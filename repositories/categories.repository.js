import { pool } from '../config/db.js';

export async function findAll() {
  const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY id');
  return rows;
}

export async function findByName(name) {
  const { rows } = await pool.query('SELECT id, name FROM categories WHERE name = $1', [name]);
  return rows[0] ?? null;
}
