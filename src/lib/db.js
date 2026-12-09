import { Pool } from "pg";

// Pool disimpan di globalThis agar tidak dibuat ulang setiap hot reload saat development
const globalForDb = globalThis;

function createPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL belum diatur di .env.local");
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  pool.on("error", (error) => {
    console.error("[db]", error.message);
  });

  return pool;
}

export function getPool() {
  if (!globalForDb.__siagaPool) {
    globalForDb.__siagaPool = createPool();
  }
  return globalForDb.__siagaPool;
}

export async function query(text, params = []) {
  return getPool().query(text, params);
}

// Beberapa query dalam satu transaksi. Jika salah satu gagal, semuanya dibatalkan.
export async function withTransaction(work) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}