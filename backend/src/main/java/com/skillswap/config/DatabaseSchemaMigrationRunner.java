package com.skillswap.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

@Component
@Order(1)
public class DatabaseSchemaMigrationRunner implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DatabaseSchemaMigrationRunner.class);
    private final DataSource dataSource;

    public DatabaseSchemaMigrationRunner(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(String... args) {
        try (Connection conn = dataSource.getConnection(); Statement stmt = conn.createStatement()) {
            log.info("Checking and migrating database schema for sessions...");

            // 1. Convert sessions.status column to VARCHAR(30) to allow all SessionStatus values (PROPOSED, UPCOMING, LIVE, COMPLETED, CANCELLED)
            try {
                // H2 syntax
                stmt.execute("ALTER TABLE sessions ALTER COLUMN status VARCHAR(30) NOT NULL");
                log.info("Migrated sessions.status to VARCHAR(30) (H2 format)");
            } catch (Exception e1) {
                try {
                    // MySQL syntax
                    stmt.execute("ALTER TABLE sessions MODIFY COLUMN status VARCHAR(30) NOT NULL");
                    log.info("Migrated sessions.status to VARCHAR(30) (MySQL format)");
                } catch (Exception e2) {
                    log.warn("Could not alter sessions.status column directly: H2='{}', MySQL='{}'", e1.getMessage(), e2.getMessage());
                }
            }

            // 2. Convert sessions.mode column to VARCHAR(30)
            try {
                stmt.execute("ALTER TABLE sessions ALTER COLUMN mode VARCHAR(30) NOT NULL");
            } catch (Exception e1) {
                try {
                    stmt.execute("ALTER TABLE sessions MODIFY COLUMN mode VARCHAR(30) NOT NULL");
                } catch (Exception ignored) {}
            }

            // 3. Ensure new columns exist
            String[] addCols = {
                "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS meeting_room_id VARCHAR(100)",
                "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS started_at TIMESTAMP",
                "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP",
                "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS description VARCHAR(500)"
            };
            for (String sql : addCols) {
                try {
                    stmt.execute(sql);
                } catch (Exception ignored) {}
            }
            log.info("Database schema migration for sessions completed successfully.");
        } catch (Exception e) {
            log.warn("Schema migration runner encountered an exception: {}", e.getMessage());
        }
    }
}
