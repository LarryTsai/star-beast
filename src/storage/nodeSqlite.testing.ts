import { DatabaseSync } from "node:sqlite";
import { openSqliteDb, type SqlDriver } from "./sqliteDb";

const opened = new Map<string, DatabaseSync>();

/** 測試用：以 Node 內建的 SQLite 執行和 App 相同的存檔程式；同名會打開同一份資料 */
export function openNodeSqlite(name: string) {
  let sqlite = opened.get(name);
  if (!sqlite) opened.set(name, (sqlite = new DatabaseSync(":memory:")));
  const db = sqlite;
  const driver: SqlDriver = {
    exec: async (sql) => db.exec(sql),
    run: async (sql, values) => void db.prepare(sql).run(...values),
    all: async (sql, values) => db.prepare(sql).all(...values) as { body: string }[],
  };
  return openSqliteDb(driver);
}
