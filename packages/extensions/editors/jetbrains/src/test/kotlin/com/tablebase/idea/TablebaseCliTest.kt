package com.tablebase.idea

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TablebaseCliTest {
    @Test
    fun `inspectArgs builds the csv inspect command line`() {
        assertEquals(
            listOf("csv", "inspect", "data.csv"),
            TablebaseCli.inspectArgs("data.csv"),
        )
    }

    @Test
    fun `statsArgs builds the csv stats command line`() {
        assertEquals(
            listOf("csv", "stats", "data.tsv"),
            TablebaseCli.statsArgs("data.tsv"),
        )
    }

    @Test
    fun `toSqliteArgs builds the csv to-sqlite command line`() {
        assertEquals(
            listOf("csv", "to-sqlite", "data.csv", "out.db"),
            TablebaseCli.toSqliteArgs("data.csv", "out.db"),
        )
    }

    @Test
    fun `tablesArgs builds the sqlite tables command line`() {
        assertEquals(
            listOf("sqlite", "tables", "app.db"),
            TablebaseCli.tablesArgs("app.db"),
        )
    }

    @Test
    fun `schemaArgs lists all tables without a name`() {
        assertEquals(
            listOf("sqlite", "schema", "app.db"),
            TablebaseCli.schemaArgs("app.db"),
        )
    }

    @Test
    fun `schemaArgs passes a table name`() {
        assertEquals(
            listOf("sqlite", "schema", "app.db", "users"),
            TablebaseCli.schemaArgs("app.db", "users"),
        )
    }

    @Test
    fun `queryArgs builds the sqlite query command line`() {
        assertEquals(
            listOf("sqlite", "query", "app.db", "SELECT 1"),
            TablebaseCli.queryArgs("app.db", "SELECT 1"),
        )
    }

    @Test
    fun `exportArgs builds the sqlite export command line`() {
        assertEquals(
            listOf("sqlite", "export", "app.db", "users", "users.csv"),
            TablebaseCli.exportArgs("app.db", "users", "users.csv"),
        )
    }

    @Test
    fun `isCsvFile accepts csv and tsv only`() {
        assertTrue(TablebaseCli.isCsvFile("/data/users.csv"))
        assertTrue(TablebaseCli.isCsvFile("/data/users.TSV"))
        assertFalse(TablebaseCli.isCsvFile("/data/app.db"))
        assertFalse(TablebaseCli.isCsvFile("/data/notes.txt"))
    }

    @Test
    fun `isSqliteFile accepts common database extensions`() {
        assertTrue(TablebaseCli.isSqliteFile("/data/app.db"))
        assertTrue(TablebaseCli.isSqliteFile("/data/app.sqlite"))
        assertTrue(TablebaseCli.isSqliteFile("/data/app.sqlite3"))
        assertTrue(TablebaseCli.isSqliteFile("/data/app.DB3"))
        assertFalse(TablebaseCli.isSqliteFile("/data/users.csv"))
    }
}
