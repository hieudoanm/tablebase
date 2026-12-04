# CLI reference

`tablebase` has two command groups: `csv` and `sqlite`.

## `tablebase csv`

| Command       | Description                                                        |
| ------------- | ------------------------------------------------------------------ |
| `inspect`     | Show file shape: delimiter, rows, columns, header                   |
| `head`        | Print the first N rows (default 10)                                 |
| `stats`       | Per-column statistics: fill, numeric ratio, min/max, distinct count |
| `query`       | Run SQL over the CSV (loaded into an in-memory SQLite table named after the file stem) |
| `to-sqlite`   | Import a CSV into a SQLite database (creates the table if needed)   |

## `tablebase sqlite`

| Command  | Description                                             |
| -------- | ------------------------------------------------------- |
| `tables` | List tables with row counts                             |
| `schema` | Show the schema (all tables, or one)                    |
| `query`  | Run a read query and print JSON rows                    |
| `exec`   | Run arbitrary SQL (DDL/DML); prints affected row count  |
| `import` | Import a CSV file as a table                            |
| `export` | Export a table (or query result) to CSV                 |

## Examples

```bash
tablebase csv inspect sales.csv
tablebase csv stats sales.csv --json | jq '.columns[].numeric_ratio'
tablebase csv query sales.csv --sql "SELECT region, SUM(units) FROM sales GROUP BY region"
tablebase csv to-sqlite sales.csv sales.db
tablebase sqlite tables sales.db
tablebase sqlite query sales.db "SELECT * FROM sales LIMIT 5"
tablebase sqlite export sales.db sales out.csv
```
