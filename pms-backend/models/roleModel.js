import pool from "../db.js";

export const getAllRoles = async() => {
    const result = await pool.query("SELECT * FROM roles ORDER BY id ASC");
    return result.rows;
};

export const createRole = async(name) => {
    const result = await pool.query(
        "INSERT INTO roles (name) VALUES ($1) RETURNING *", [name]
    );
    return result.rows[0];
};

export const deleteRole = async(id) => {
    await pool.query("DELETE FROM roles WHERE id = $1", [id]);
};