package com.tablebase.idea

import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.components.PersistentStateComponent
import com.intellij.openapi.components.State
import com.intellij.openapi.components.Storage

@State(name = "TablebaseSettings", storages = [Storage("tablebase.xml")])
class TablebaseSettings : PersistentStateComponent<TablebaseSettings> {
    var cliPath: String = TablebaseCli.DEFAULT_CLI

    override fun getState(): TablebaseSettings = this
    override fun loadState(state: TablebaseSettings) {
        cliPath = state.cliPath
    }

    companion object {
        val instance: TablebaseSettings
            get() =
                ApplicationManager.getApplication()
                    .getService(TablebaseSettings::class.java)

        var cliPath: String
            get() = instance.cliPath
            set(value) {
                instance.cliPath = value
            }
    }
}
