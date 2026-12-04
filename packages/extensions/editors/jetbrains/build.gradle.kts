import org.jetbrains.intellij.platform.gradle.IntelliJPlatformType

plugins {
    kotlin("jvm") version "2.5.0"
    id("org.jetbrains.intellij.platform") version "2.20.1"
    id("org.jetbrains.kotlinx.kover") version "0.9.11"
}

group = "io.github.hieudoanm.tablebase.idea"
version = "0.0.1"

repositories {
    mavenCentral()
    intellijPlatform {
        defaultRepositories()
    }
}

kotlin {
    jvmToolchain(21)
}

dependencies {
    intellijPlatform {
        create(IntelliJPlatformType.IntellijIdeaCommunity, "2024.3")
    }
    testImplementation("junit:junit:4.13.2")
}

tasks.test {
    useJUnit()
}

// Coverage is gated on the pure-Kotlin helpers (argument building, file
// detection); the IDE-bound settings/actions classes require the IDE test
// framework and are excluded from the gate.
kover {
    reports {
        filters {
            excludes {
                classes(
                    "com.tablebase.idea.TablebaseSettings*",
                    "com.tablebase.idea.actions.*",
                )
            }
        }
        verify {
            rule {
                minBound(80, coverageUnits = kotlinx.kover.gradle.plugin.dsl.CoverageUnit.LINE)
                minBound(80, coverageUnits = kotlinx.kover.gradle.plugin.dsl.CoverageUnit.BRANCH)
            }
        }
    }
}

intellijPlatform {
    pluginConfiguration {
        id = "io.github.hieudoanm.tablebase.idea"
        name = "tablebase — CSV & SQLite Toolkit"
        version = "0.0.1"
        description = """
            Inspect, query and convert CSV/TSV files and SQLite databases with
            the `tablebase` CLI: `tablebase csv inspect|stats|to-sqlite` and
            `tablebase sqlite tables|schema|query|export`. The CLI path is
            configurable in Settings → Tools → tablebase.
        """.trimIndent()
        vendor {
            name = "hieudoanm"
        }
    }
}
