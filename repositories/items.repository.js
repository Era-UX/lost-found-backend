import { pool } from '../config/db.js';

// Used by findAll and findById. It has no user values, only column names.
// TO_CHAR returns the date as text, otherwise pg makes a JavaScript Date object.
const SELECT_ITEMS = `
  SELECT i.id, i.title, i.category_id AS "categoryId", c.name AS category,
         i.found_at AS "foundAt", TO_CHAR(i.date_found, 'YYYY-MM-DD') AS "dateFound", i.claimed
  FROM items i
  JOIN categories c ON c.id = i.category_id`;

// % and _ are special characters in LIKE, so we escape them to search for them as normal text
function toLikePattern(search) {
  return `%${search.replace(/[\\%_]/g, '\\$&')}%`;
}

// A filter that is null is skipped
export async function findAll({ category, search }) {
  const { rows } = await pool.query(
    `${SELECT_ITEMS}
     WHERE ($1::text IS NULL OR c.name = $1)
       AND ($2::text IS NULL OR i.title ILIKE $2 OR i.found_at ILIKE $2)
     ORDER BY i.id`,
    [category || null, search ? toLikePattern(search) : null]
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_ITEMS} WHERE i.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getStats() {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE claimed)::int AS claimed,
            COUNT(*) FILTER (WHERE NOT claimed)::int AS unclaimed
     FROM items`
  );
  return rows[0];
}

// INSERT and UPDATE return only the id, then findById adds the category name
export async function create(item) {
  const { rows } = await pool.query(
    `INSERT INTO items (title, category_id, found_at, date_found, claimed)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [item.title, item.categoryId, item.foundAt, item.dateFound, item.claimed]
  );
  return findById(rows[0].id);
}

export async function update(id, item) {
  const { rows } = await pool.query(
    `UPDATE items
     SET title = $2, category_id = $3, found_at = $4, date_found = $5, claimed = $6
     WHERE id = $1
     RETURNING id`,
    [id, item.title, item.categoryId, item.foundAt, item.dateFound, item.claimed]
  );
  return rows.length > 0 ? findById(id) : null;
}

export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM items WHERE id = $1', [id]);
  return rowCount > 0;
}
