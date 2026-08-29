import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "path";
import fs from "fs";

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "scalecontab.db");

// Make sure the folder that holds the SQLite file exists
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
const db = drizzle(sqlite);

console.log(`Aplicando migrations em ${dbPath} ...`);
migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
console.log("Migrations aplicadas com sucesso.");

sqlite.close();
