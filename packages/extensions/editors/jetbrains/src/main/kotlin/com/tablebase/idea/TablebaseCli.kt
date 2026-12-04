package com.tablebase.idea

/** Pure helpers shared by the plugin actions — kept IDE-free so they can be
 * unit-tested without the IntelliJ test framework. */
object TablebaseCli {
    const val DEFAULT_CLI = "tablebase"

    /** `tablebase csv inspect <file>` */
    fun inspectArgs(file: String): List<String> = listOf("csv", "inspect", file)

    /** `tablebase csv stats <file>` */
    fun statsArgs(file: String): List<String> = listOf("csv", "stats", file)

    /** `tablebase csv to-sqlite <file> <db>` */
    fun toSqliteArgs(file: String, db: String): List<String> =
        listOf("csv", "to-sqlite", file, db)

    /** `tablebase sqlite tables <db>` */
    fun tablesArgs(db: String): List<String> = listOf("sqlite", "tables", db)

    /** `tablebase sqlite schema <db> [table]` */
    fun schemaArgs(db: String, table: String? = null): List<String> =
        if (table == null) listOf("sqlite", "schema", db)
        else listOf("sqlite", "schema", db, table)

    /** `tablebase sqlite query <db> <sql>` */
    fun queryArgs(db: String, sql: String): List<String> =
        listOf("sqlite", "query", db, sql)

    /** `tablebase sqlite export <db> <source> <out>` */
    fun exportArgs(db: String, source: String, out: String): List<String> =
        listOf("sqlite", "export", db, source, out)

    /** `tablebase sqlite tables <db> --json` */
    fun tablesJsonArgs(db: String): List<String> =
        listOf("sqlite", "tables", db, "--json")

    /** `tablebase sqlite rows <db> <table> --limit <n>` */
    fun rowsArgs(db: String, table: String, limit: Int = 1000): List<String> =
        listOf("sqlite", "rows", db, table, "--limit", limit.toString())

    /** `tablebase sqlite update <db> <table> --rowid <id> --set <col=value>` */
    fun updateArgs(db: String, table: String, rowid: Long, col: String, value: String): List<String> =
        listOf("sqlite", "update", db, table, "--rowid", rowid.toString(), "--set", "$col=$value")

    /** `tablebase sqlite insert <db> <table>` — DEFAULT VALUES row. */
    fun insertArgs(db: String, table: String): List<String> =
        listOf("sqlite", "insert", db, table)

    /** `tablebase sqlite delete <db> <table> --rowid <id>` */
    fun deleteArgs(db: String, table: String, rowid: Long): List<String> =
        listOf("sqlite", "delete", db, table, "--rowid", rowid.toString())

    /** `tablebase sqlite dbml <db> -o <out>` */
    fun dbmlArgs(db: String, out: String): List<String> =
        listOf("sqlite", "dbml", db, "-o", out)

    /** True for files the CSV commands accept. */
    fun isCsvFile(path: String): Boolean {
        val lower = path.lowercase()
        return lower.endsWith(".csv") || lower.endsWith(".tsv")
    }

    /** True for files the SQLite commands accept. */
    fun isSqliteFile(path: String): Boolean {
        val lower = path.lowercase()
        return lower.endsWith(".db") || lower.endsWith(".sqlite") ||
            lower.endsWith(".sqlite3") || lower.endsWith(".db3") ||
            lower.endsWith(".sdb")
    }
}
