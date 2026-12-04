//! CSV inspection and SQLite helpers shared by the `tablebase` CLI and the
//! editor extensions.

pub mod csv;
pub mod sqlite;

pub use csv::{ColumnStats, CsvInfo, sniff_delimiter};
pub use sqlite::{SqliteDb, TableInfo};
