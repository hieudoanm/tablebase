//! SQLite helpers: open/create databases, list tables, run queries.

use std::path::{Path, PathBuf};

use rusqlite::{Connection, OpenFlags, params};
use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum SqliteError {
    #[error("sqlite: {0}")]
    Sqlite(#[from] rusqlite::Error),
    #[error("io: {0}")]
    Io(#[from] std::io::Error),
    #[error("invalid identifier: {0}")]
    BadIdent(String),
}

/// Quote an identifier for safe interpolation into DDL/DML. Only
/// `[A-Za-z0-9_]` passes through unquoted; everything else is `"`-escaped.
pub fn quote_ident(name: &str) -> Result<String, SqliteError> {
    if name.is_empty() || name.len() > 128 {
        return Err(SqliteError::BadIdent(name.to_string()));
    }
    if name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
        Ok(name.to_string())
    } else {
        Ok(format!("\"{}\"", name.replace('"', "\"\"")))
    }
}

#[derive(Debug)]
pub struct SqliteDb {
    conn: Connection,
    pub path: PathBuf,
}

impl SqliteDb {
    /// Open an existing database read-write, or create it when `create` is set.
    pub fn open(path: &Path, create: bool) -> Result<Self, SqliteError> {
        let flags = if create {
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_CREATE
                | OpenFlags::SQLITE_OPEN_URI
        } else {
            OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_URI
        };
        let conn = Connection::open_with_flags(path, flags)?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        Ok(Self {
            conn,
            path: path.to_path_buf(),
        })
    }

    /// In-memory database — used by `csv query` to run SQL over imported rows.
    pub fn memory() -> Result<Self, SqliteError> {
        Ok(Self {
            conn: Connection::open_in_memory()?,
            path: PathBuf::from(":memory:"),
        })
    }

    pub fn execute(&self, sql: &str) -> Result<usize, SqliteError> {
        Ok(self.conn.execute(sql, params![])?)
    }

    /// Run a query and return rows as JSON-ish string records.
    pub fn query_json(&self, sql: &str) -> Result<Vec<serde_json::Value>, SqliteError> {
        let mut stmt = self.conn.prepare(sql)?;
        let cols: Vec<String> = stmt.column_names().iter().map(|s| s.to_string()).collect();
        let mut rows = stmt.query([])?;
        let mut out = Vec::new();
        while let Some(row) = rows.next()? {
            let mut obj = serde_json::Map::new();
            for (i, name) in cols.iter().enumerate() {
                let v = row.get_ref(i)?;
                let val = match v {
                    rusqlite::types::ValueRef::Null => serde_json::Value::Null,
                    rusqlite::types::ValueRef::Integer(n) => serde_json::Value::from(n),
                    rusqlite::types::ValueRef::Real(f) => serde_json::Value::from(f),
                    rusqlite::types::ValueRef::Text(t) => {
                        serde_json::Value::from(String::from_utf8_lossy(t).into_owned())
                    }
                    rusqlite::types::ValueRef::Blob(b) => {
                        serde_json::Value::from(format!("<blob {} bytes>", b.len()))
                    }
                };
                obj.insert(name.clone(), val);
            }
            out.push(serde_json::Value::Object(obj));
        }
        Ok(out)
    }

    /// List user tables (excludes `sqlite_*` internals).
    pub fn tables(&self) -> Result<Vec<TableInfo>, SqliteError> {
        let mut stmt = self.conn.prepare(
            "SELECT name FROM sqlite_master \
             WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
        )?;
        let names = stmt
            .query_map([], |r| r.get::<_, String>(0))?
            .collect::<Result<Vec<_>, _>>()?;
        let mut out = Vec::new();
        for name in names {
            let rows: i64 = self.conn.query_row(
                &format!("SELECT COUNT(*) FROM {}", quote_ident(&name)?),
                [],
                |r| r.get(0),
            )?;
            out.push(TableInfo {
                name,
                rows: rows as u64,
            });
        }
        Ok(out)
    }

    /// CREATE TABLE IF NOT EXISTS for CSV import — all columns TEXT, then
    /// callers may ALTER for typed imports later.
    pub fn create_table_from_headers(
        &self,
        table: &str,
        headers: &[String],
    ) -> Result<(), SqliteError> {
        let t = quote_ident(table)?;
        let mut cols = Vec::with_capacity(headers.len());
        for (i, h) in headers.iter().enumerate() {
            let name = if h.trim().is_empty() {
                format!("col{}", i + 1)
            } else {
                h.trim().to_string()
            };
            cols.push(format!("{} TEXT", quote_ident(&name)?));
        }
        let cols = cols.join(", ");
        self.execute(&format!("CREATE TABLE IF NOT EXISTS {t} ({cols})"))?;
        Ok(())
    }

    /// Insert one CSV record into `table` positionally. Values stay TEXT —
    /// SQLite's dynamic typing coerces on comparison.
    pub fn insert_record(
        &self,
        table: &str,
        record: &csv::StringRecord,
    ) -> Result<(), SqliteError> {
        let t = quote_ident(table)?;
        let placeholders = (1..=record.len())
            .map(|i| format!("?{i}"))
            .collect::<Vec<_>>()
            .join(", ");
        let mut stmt = self
            .conn
            .prepare(&format!("INSERT INTO {t} VALUES ({placeholders})"))?;
        let values: Vec<String> = record.iter().map(str::to_string).collect();
        stmt.execute(rusqlite::params_from_iter(values.iter()))?;
        Ok(())
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct TableInfo {
    pub name: String,
    pub rows: u64,
}
