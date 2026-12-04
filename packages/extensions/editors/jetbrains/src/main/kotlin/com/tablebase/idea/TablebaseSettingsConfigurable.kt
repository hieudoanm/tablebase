package com.tablebase.idea

import com.intellij.openapi.options.Configurable
import com.intellij.openapi.options.ConfigurationException
import com.intellij.openapi.ui.TextFieldWithBrowseButton
import com.intellij.ui.components.JBLabel
import com.intellij.util.ui.FormBuilder
import java.awt.BorderLayout
import javax.swing.JComponent
import javax.swing.JPanel

class TablebaseSettingsConfigurable : Configurable {
    private val cliPathField = TextFieldWithBrowseButton().apply {
        text = TablebaseSettings.cliPath
    }
    private var panel: JPanel? = null

    override fun getDisplayName() = "tablebase"

    override fun createComponent(): JComponent {
        val form =
            FormBuilder.createFormBuilder()
                .addLabeledComponent(JBLabel("tablebase CLI path:"), cliPathField)
                .addComponentFillVertically(JPanel(), 0)
                .panel
        panel = JPanel(BorderLayout()).apply { add(form, BorderLayout.NORTH) }
        return panel!!
    }

    override fun isModified(): Boolean = cliPathField.text != TablebaseSettings.cliPath

    @Throws(ConfigurationException::class)
    override fun apply() {
        TablebaseSettings.cliPath =
            cliPathField.text.trim().ifEmpty { TablebaseCli.DEFAULT_CLI }
    }

    override fun reset() {
        cliPathField.text = TablebaseSettings.cliPath
    }

    override fun disposeUIResources() {
        panel = null
    }
}
