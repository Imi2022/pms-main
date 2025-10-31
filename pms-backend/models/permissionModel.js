import pool from "../db.js";

export const getAllPermissions = async() => {
    const result = await pool.query(
        "SELECT * FROM permissions ORDER BY id ASC"
    );
    return result.rows;
};

export const createPermission = async(name) => {
    const result = await pool.query(
        "INSERT INTO permissions (name) VALUES ($1) RETURNING *", [name]
    );
    return result.rows[0];
};

export const deletePermission = async(id) => {
    await pool.query("DELETE FROM permissions WHERE id = $1", [id]);
};