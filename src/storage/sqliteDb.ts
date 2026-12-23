import { CHILD_ID } from "../shared/constants/defaults";
import { newGameData } from "./backup";
import { SINGLETONS, type GameDb, type TableName, type Tables, type WriteTx } from "./gameDb";

/** App 用 expo-sqlite，測試用 Node 內建的 SQLite */
export interface SqlDriver {
  exec(sql: string): Promise<void>;
  run(sql: string, values: string[]): Promise<void>;
  all(sql: string, values: string[]): Promise<{ body: string }[]>;
}

const SCHEMA_VERSION = 1;

/** 每筆存成 JSON；資料量小，且欄位檢查已由型別與備份格式負責 */
const SCHEMA = `
  CREATE TABLE records (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    store TEXT NOT NULL,
    id TEXT NOT NULL,
    body TEXT NOT NULL,
    UNIQUE (store, id)
  );
`;

function idOf<T extends TableName>(table: T, row: Tables[T]): string {
  if (SINGLETONS.includes(table)) return CHILD_ID;
  switch (table) {
    case "profiles":
      return (row as Tables["profiles"]).childId;
    case "unlocked_creatures":
      return (row as Tables["unlocked_creatures"]).creatureId;
    case "evolution_history":
      return String((row as Tables["evolution_history"]).stage);
    case "room_items":
      return (row as Tables["room_items"]).toyId;
    case "stickers":
      return (row as Tables["stickers"]).picture;
    case "princesses":
      return (row as Tables["princesses"]).princessId;
    case "quest_days":
      return (row as Tables["quest_days"]).day;
    case "pets":
      return String((row as Tables["pets"]).egg);
    default:
      return (row as Tables["star_transactions"]).id;
  }
}

export async function openSqliteDb(
  driver: SqlDriver,
  newId: () => string = () => crypto.randomUUID(),
): Promise<GameDb> {
  const tx: WriteTx = {
    async get(table, id) {
      const [row] = await driver.all("SELECT body FROM records WHERE store = ? AND id = ?", [table, id]);
      return row && JSON.parse(row.body);
    },
    async all(table) {
      const order = table === "star_transactions" ? "seq" : "id";
      const rows = await driver.all(`SELECT body FROM records WHERE store = ? ORDER BY ${order}`, [table]);
      return rows.map((row) => JSON.parse(row.body));
    },
    add: (table, row) =>
      driver.run("INSERT INTO records (store, id, body) VALUES (?, ?, ?)", [
        table,
        idOf(table, row),
        JSON.stringify(row),
      ]),
    put: (table, row) =>
      driver.run(
        `INSERT INTO records (store, id, body) VALUES (?, ?, ?)
         ON CONFLICT (store, id) DO UPDATE SET body = excluded.body`,
        [table, idOf(table, row), JSON.stringify(row)],
      ),
    clear: (table) => driver.run("DELETE FROM records WHERE store = ?", [table]),
  };

  // 共用一條連線，所以交易一個接一個執行，不會互相混在一起
  let last: Promise<unknown> = Promise.resolve();
  function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
    const run = last.then(work, work);
    last = run.catch(() => undefined);
    return run;
  }

  async function transaction<T>(begin: string, work: () => Promise<T>): Promise<T> {
    await driver.exec(begin);
    try {
      const result = await work();
      await driver.exec("COMMIT");
      return result;
    } catch (error) {
      await driver.exec("ROLLBACK").catch(() => undefined);
      throw error;
    }
  }

  const db: GameDb = {
    read: (work) => oneAtATime(() => transaction("BEGIN", () => work(tx))),
    write: (work) => oneAtATime(() => transaction("BEGIN IMMEDIATE", () => work(tx))),
  };

  // 新版本在後面加上 if (version < N)，不要修改既有區塊
  const [current] = await driver.all(
    "SELECT CAST(user_version AS TEXT) AS body FROM pragma_user_version",
    [],
  );
  const version = Number(current?.body ?? 0);
  if (version < 1) {
    await transaction("BEGIN IMMEDIATE", async () => {
      await driver.exec(SCHEMA);
      const { profile, settings, unlocked } = newGameData(new Date());
      await tx.add("profiles", profile);
      await tx.add("settings", settings);
      for (const creature of unlocked) await tx.add("unlocked_creatures", creature);
      await tx.add("sync_state", { saveId: newId() });
      await driver.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    });
  }
  return db;
}
