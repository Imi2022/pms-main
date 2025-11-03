const pool = require("../config/db");

// Get all permissions
const getAllPermissions = async() => {
    const { rows } = await pool.query(
        "SELECT id, permission_name FROM permissions ORDER BY id ASC"
    );
    return rows;
};

// Create a new permission
const createPermission = async(name) => {
    const { rows } = await pool.query(
        "INSERT INTO permissions (permission_name) VALUES ($1) RETURNING *", [name]
    );
    return rows[0];
};

// Update a permission
const updatePermission = async(id, name) => {
    const { rows } = await pool.query(
        "UPDATE permissions SET permission_name = $1 WHERE id = $2 RETURNING *", [name, id]
    );
    return rows[0];
};

// Delete a permission
const deletePermission = async(id) => {
    await pool.query("DELETE FROM permissions WHERE id = $1", [id]);
};

module.exports = {
    getAllPermissions,
    createPermission,
    updatePermission,
    deletePermission,
};