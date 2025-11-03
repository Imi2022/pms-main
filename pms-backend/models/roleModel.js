// models/roleModel.js
import pool from "../config/db.js"; // make sure config/db.js is ESM and exports default pool

export const getAllRoles = async() => {
    const { rows } = await pool.query("SELECT * FROM roles ORDER BY id ASC");
    return rows;
};

export const createRole = async(name, permissions = []) => {
    // permissions stored as JSONB. If your DB column is just text, adapt it.
    const { rows } = await pool.query(
        `INSERT INTO roles (name, permissions) VALUES ($1, $2) RETURNING *`, [name, JSON.stringify(permissions)]
    );
    return rows[0];
};

export const deleteRole = async(id) => {
    await pool.query("DELETE FROM roles WHERE id = $1", [id]);
};