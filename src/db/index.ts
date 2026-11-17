import * as SQLite from 'expo-sqlite';
import {
  CREATE_CUSTOMERS_TABLE_SQL,
  CREATE_DELIVERIES_TABLE_SQL,
  CREATE_DAILY_STOCKS_TABLE_SQL,
  CREATE_INDEXES_SQL,
} from './schema';

const DB_NAME = 'jalhisab.db';
const TARGET_SCHEMA_VERSION = 3;

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function flushDatabase(db?: SQLite.SQLiteDatabase): Promise<void> {
  const targetDb = db || (await SQLite.openDatabaseAsync(DB_NAME));
  await targetDb.execAsync(`
    PRAGMA foreign_keys = OFF;
    DROP TABLE IF EXISTS deliveries;
    DROP TABLE IF EXISTS customers;
    PRAGMA foreign_keys = ON;
    PRAGMA user_version = ${TARGET_SCHEMA_VERSION};
  `);
  await targetDb.execAsync(CREATE_CUSTOMERS_TABLE_SQL);
  await targetDb.execAsync(CREATE_DELIVERIES_TABLE_SQL);
  await targetDb.execAsync(CREATE_DAILY_STOCKS_TABLE_SQL);
  await targetDb.execAsync(CREATE_INDEXES_SQL);
  console.log('Database flushed and recreated with empty pristine tables.');
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;
      `);

      // Check current user_version
      const versionResult = await db.getFirstAsync<{ user_version: number }>(
        'PRAGMA user_version;'
      );
      const currentVersion = versionResult?.user_version ?? 0;

      // If database version is older than target, flush and recreate clean schema
      if (currentVersion < TARGET_SCHEMA_VERSION) {
        await flushDatabase(db);
      } else {
        // Ensure tables and indexes exist
        await db.execAsync(CREATE_CUSTOMERS_TABLE_SQL);
        await db.execAsync(CREATE_DELIVERIES_TABLE_SQL);
        await db.execAsync(CREATE_DAILY_STOCKS_TABLE_SQL);
        await db.execAsync(CREATE_INDEXES_SQL);
      }

      dbInstance = db;
      return db;
    } catch (err) {
      initPromise = null;
      console.error('Database initialization error:', err);
      throw err;
    }
  })();

  return initPromise;
}

export async function initDatabase(): Promise<void> {
  await getDatabase();
}

export * from './schema';
