# 06 — API Specification

## `tablebase csv`

| Command       | Description                                                        |
| ------------- | ------------------------------------------------------------------ |
| `inspect`     | Show file shape: delimiter, rows, columns, header                   |
| `head`        | Print the first N rows (default 10)                                 |
| `stats`       | Per-column statistics: fill, numeric ratio, min/max, distinct count |
| `query`       | Run SQL over the CSV (loaded into an in-memory SQLite table named after the file stem) |
| `to-sqlite`   | Import a CSV into a SQLite database (creates the table if needed)   |

## `tablebase sqlite`

| Command   | Description                                             |
| --------- | ------------------------------------------------------- |
| `tables`  | List tables with row counts (`--json` for machines)     |
| `schema`  | Show the schema (all tables, or one)                    |
| `query`   | Run a read query and print JSON rows                    |
| `exec`    | Run arbitrary SQL (DDL/DML); prints affected row count  |
| `import`  | Import a CSV file as a table                            |
| `export`  | Export a table (or query result) to CSV                 |
| `rows`    | Show table rows as JSON (`_tb_rowid` on rowid tables)   |
| `update`  | Update cells: `--rowid N --set col=value` (repeatable)  |
| `insert`  | Insert a row: `--set col=value` (repeatable)            |
| `delete`  | Delete a row by `--rowid`                               |
| `dbml`    | Generate DBML (dbdiagram.io) schema; `-o file` or stdout |

`update`/`insert`/`delete` operate on rowid-addressed tables; WITHOUT ROWID
tables are read-only through these commands. `--set` values are JSON-decoded
when possible (`30`, `9.5`, `true`, `null`, `"text"`), else stored as TEXT.

## Examples

```bash
tablebase csv inspect sales.csv
tablebase csv stats sales.csv --json | jq '.columns[].numeric_ratio'
tablebase csv query sales.csv --sql "SELECT region, SUM(units) FROM sales GROUP BY region"
tablebase csv to-sqlite sales.csv sales.db
tablebase sqlite tables sales.db
tablebase sqlite query sales.db "SELECT * FROM sales LIMIT 5"
tablebase sqlite export sales.db sales out.csv
tablebase sqlite rows sales.db sales --limit 5
tablebase sqlite update sales.db sales --rowid 3 --set region=EMEA
tablebase sqlite insert sales.db sales --set region=APAC --set units=10
tablebase sqlite dbml sales.db -o sales.dbml
```
