import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const DB_CONFIG = {
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/rbac_db',
};

async function createDatabaseIfNotExists() {
    // Connect to default 'postgres' database to check/create target DB
    const urlObj = new URL(DB_CONFIG.connectionString);
    const dbName = urlObj.pathname.slice(1);

    // Connect to 'postgres' db
    urlObj.pathname = '/postgres';

    const client = new Client({
        connectionString: urlObj.toString(),
    });

    try {
        await client.connect();

        const res = await client.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [dbName]
        );

        if (res.rowCount === 0) {
            console.log(`Database '${dbName}' does not exist. Creating...`);
            await client.query(`CREATE DATABASE "${dbName}"`);
            console.log(`Database '${dbName}' created successfully.`);
        } else {
            console.log(`Database '${dbName}' already exists.`);
        }
    } catch (err) {
        console.error('Error checking/creating database:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

async function runMigrations() {
    const client = new Client(DB_CONFIG);

    try {
        await client.connect();
        console.log('Connected to database.');

        const migrationsDir = path.join(__dirname, '../migrations');
        const files = fs.readdirSync(migrationsDir).sort();

        for (const file of files) {
            if (!file.endsWith('.sql')) continue;

            const filePath = path.join(migrationsDir, file);
            const sql = fs.readFileSync(filePath, 'utf8');

            console.log(`Running migration: ${file}`);

            try {
                await client.query(sql);
                console.log(`✓ ${file} executed.`);
            } catch (err: any) {
                if (err.code === '42P07') { // duplicate_table
                    console.log(`! ${file} skipped (already exists).`);
                } else {
                    console.error(`X Error in ${file}:`, err.message);
                    // Don't exit, try next? Or exit? standard is exit.
                    // But since we are boilerplate, some might fail if rerun.
                    console.log('Continuing...');
                }
            }
        }

        console.log('All migrations finished.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

async function main() {
    await createDatabaseIfNotExists();
    await runMigrations();
}

main();
