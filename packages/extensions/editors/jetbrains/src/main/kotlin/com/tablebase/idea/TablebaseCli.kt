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

    /** True for files the CSV commands accept. */
    fun isCsvFile(path: String): Boolean {
        val lower = path.lowercase()
        return lower.endsWith(".csv") || lower.endsWith(".tsv")
    }

    /** True for files the SQLite commands accept. */
    fun isSqliteFile(path: String): Boolean {
        val lower = path.lowercase()
        return lower.endsWith(".db") || lower.endsWith(".sqlite") ||
            lower.endsWith(".sqlite3") || lower.endsWith(".db3")
    }
}
