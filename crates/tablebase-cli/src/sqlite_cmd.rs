//! `tablebase sqlite` subcommands.

use std::path::PathBuf;

use clap::Subcommand;
use tablebase_core::sqlite::{SqliteDb, quote_ident};

use crate::{DelimiterArg, csv_cmd::Result, must_exist};

#[derive(Subcommand)]
pub enum SqliteCommand {
    /// List tables with row counts.
    Tables { db: PathBuf },
    /// Show the schema (all tables, or one).
    Schema { db: PathBuf, table: Option<String> },
    /// Run a read query and print JSON rows.
    Query {
        db: PathBuf,
        sql: String,
        /// Max rows to print (default: all).
        #[arg(long)]
        limit: Option<usize>,
    },
    /// Run arbitrary SQL (DDL/DML). Prints affected row count.
    Exec { db: PathBuf, sql: String },
    /// Import a CSV file as a table.
    Import {
        db: PathBuf,
        file: PathBuf,
        /// Target table name (default: file stem).
        #[arg(long)]
        table: Option<String>,
        #[command(flatten)]
        delim: DelimiterArg,
        /// Append to an existing table instead of replacing it.
        #[arg(long)]
        append: bool,
    },
    /// Export a table (or query result) to CSV.
    Export {
        db: PathBuf,
        /// Table name, or a SELECT statement when it starts with SELECT/WITH.
        source: String,
        out: PathBuf,
    },
}

pub fn run(command: SqliteCommand) -> Result<()> {
    match command {
        SqliteCommand::Tables { db } => {
            let db = must_exist(&db, "database")?;
            let conn = SqliteDb::open(&db, false)?;
            for t in conn.tables()? {
                println!("{:<40} {}", t.name, t.rows);
            }
        }
        SqliteCommand::Schema { db, table } => {
            let db = must_exist(&db, "database")?;
            let conn = SqliteDb::open(&db, false)?;
            match table {
                Some(t) => print_schema(&conn, &t)?,
                None => {
                    for t in conn.tables()? {
                        print_schema(&conn, &t.name)?;
                    }
                }
            }
        }
        SqliteCommand::Query { db, sql, limit } => {
            let db = must_exist(&db, "database")?;
            let conn = SqliteDb::open(&db, false)?;
            let mut rows = conn.query_json(&sql)?;
            if let Some(n) = limit {
                rows.truncate(n);
            }
            if rows.is_empty() {
                println!("(0 rows)");
            } else {
                println!("{}", serde_json::to_string_pretty(&rows)?);
            }
        }
        SqliteCommand::Exec { db, sql } => {
            let db = must_exist(&db, "database")?;
            let conn = SqliteDb::open(&db, false)?;
            let n = conn.execute(&sql)?;
            println!("{n} row(s) affected");
        }
        SqliteCommand::Import {
            db,
            file,
            table,
            delim,
            append,
        } => {
            let db_path = must_exist(&db, "database")?;
            let file = must_exist(&file, "csv")?;
            let table = table.unwrap_or_else(|| table_name_for(&file));
            let conn = SqliteDb::open(&db_path, true)?;
            import_csv(&conn, &file, delim.byte(), &table, append)?;
            let n = conn
                .tables()?
                .into_iter()
                .find(|t| t.name == table)
                .map(|t| t.rows)
                .unwrap_or(0);
            println!("imported {} rows into {table}", n);
        }
        SqliteCommand::Export { db, source, out } => {
            let db = must_exist(&db, "database")?;
            let conn = SqliteDb::open(&db, false)?;
            let is_query = {
                let s = source.trim_start().to_ascii_lowercase();
                s.starts_with("select") || s.starts_with("with")
            };
            let sql = if is_query {
                source.clone()
            } else {
                format!("SELECT * FROM {}", quote_ident(&source)?)
            };
            let rows = conn.query_json(&sql)?;
            if out.as_os_str() == "-" {
                write_csv_stdout(&rows)?;
            } else {
                write_csv(&rows, &out)?;
                println!("wrote {} rows to {}", rows.len(), out.display());
            }
        }
    }
    Ok(())
}

fn table_name_for(path: &std::path::Path) -> String {
    path.file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("data")
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
        .collect()
}

fn print_schema(conn: &SqliteDb, table: &str) -> Result<()> {
    let rows = conn.query_json(&format!(
        "SELECT sql FROM sqlite_master WHERE name = '{}'",
        table.replace('\'', "''")
    ))?;
    if let Some(sql) = rows
        .first()
        .and_then(|r| r.get("sql"))
        .and_then(|v| v.as_str())
    {
        println!("{sql};");
        return Ok(());
    }
    println!("-- no such table: {table}");
    Ok(())
}

fn import_csv(
    conn: &SqliteDb,
    file: &std::path::Path,
    delim: Option<u8>,
    table: &str,
    append: bool,
) -> Result<()> {
    use tablebase_core::csv as core_csv;
    let info = core_csv::inspect(file, delim)?;
    let records = core_csv::read_records(file, delim)?;
    if records.is_empty() {
        return Ok(());
    }
    if !append {
        conn.execute(&format!("DROP TABLE IF EXISTS {}", quote_ident(table)?))?;
    }
    conn.create_table_from_headers(table, &info.headers)?;
    let data = if info.has_header {
        &records[1..]
    } else {
        &records[..]
    };
    for rec in data {
        conn.insert_record(table, rec)?;
    }
    Ok(())
}

/// Write JSON rows to CSV using the first row's keys as headers. Column order
/// follows first-seen key order across rows (JSON objects preserve insertion
/// order via serde_json's preserve_order feature only when enabled — so we
/// union keys in first-seen order explicitly).
fn write_csv_stdout(rows: &[serde_json::Value]) -> Result<()> {
    let stdout = std::io::stdout();
    let mut wtr = csv::Writer::from_writer(stdout.lock());
    write_csv_rows(rows, &mut wtr)
}

fn write_csv(rows: &[serde_json::Value], out: &std::path::Path) -> Result<()> {
    let file = std::fs::File::create(out)?;
    let mut wtr = csv::Writer::from_writer(file);
    write_csv_rows(rows, &mut wtr)?;
    wtr.flush()?;
    Ok(())
}

fn write_csv_rows(
    rows: &[serde_json::Value],
    wtr: &mut csv::Writer<impl std::io::Write>,
) -> Result<()> {
    let mut headers: Vec<String> = Vec::new();
    for row in rows {
        if let Some(obj) = row.as_object() {
            for key in obj.keys() {
                if !headers.contains(key) {
                    headers.push(key.clone());
                }
            }
        }
    }
    wtr.write_record(&headers)?;
    for row in rows {
        let obj = row.as_object();
        let rec: Vec<String> = headers
            .iter()
            .map(|h| {
                obj.and_then(|o| o.get(h))
                    .map(|v| match v {
                        serde_json::Value::Null => String::new(),
                        serde_json::Value::String(s) => s.clone(),
                        other => other.to_string(),
                    })
                    .unwrap_or_default()
            })
            .collect();
        wtr.write_record(&rec)?;
    }
    wtr.flush()?;
    Ok(())
}
