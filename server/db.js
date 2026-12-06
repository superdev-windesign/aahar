import pg from 'pg';

// DATE columns come back as 'YYYY-MM-DD' text, not a JS Date shifted by the time zone.
pg.types.setTypeParser(1082, (v) => v);
// COUNT(*) and BIGSERIAL come back as numbers (pilot sizes are far below 2^53).
pg.types.setTypeParser(20, (v) => Number(v));

/**
 * Postgres pool with the call shape the routes use: query(sql, params) → [rows, result].
 * Write `?` placeholders; they become $1, $2 … here.
 * `url` is the Supabase connection string (Dashboard → Connect). Any pooler mode works:
 * no query relies on session settings, and India dates are computed explicitly.
 */
export function connect(url = process.env.DATABASE_URL) {
  if (!url) throw new Error('DATABASE_URL is not set');
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const pool = new pg.Pool({ connectionString: url, max: 5, ssl: local ? false : { rejectUnauthorized: false } });
  return {
    async query(sql, params = []) {
      let i = 0;
      const text = params.length ? sql.replace(/\?/g, () => `$${++i}`) : sql;
      const r = await pool.query(text, params);
      return [r.rows, r];
    },
    end: () => pool.end(),
  };
}
