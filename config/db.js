import 'dotenv/config';
import pg from 'pg';

// One shared pool for all repositories
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
pool.on('error', (err) => console.error('Database error:', err.message));
