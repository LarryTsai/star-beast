import * as SQLite from "expo-sqlite";
import type { GameDb } from "@game/storage/gameDb";
import { openSqliteDb } from "@game/storage/sqliteDb";

export async function openDb(): Promise<GameDb> {
  const sqlite = await SQLite.openDatabaseAsync("star-beast.db");
  return openSqliteDb({
    exec: (sql) => sqlite.execAsync(sql),
    run: async (sql, values) => void (await sqlite.runAsync(sql, values)),
    all: (sql, values) => sqlite.getAllAsync<{ body: string }>(sql, values),
  });
}
