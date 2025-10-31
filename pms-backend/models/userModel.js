const pool = require('../config/db');

// Get all users
const getAllUsers = async() => {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
    return result.rows;
};

// Get a user by ID
const getUserById = async(id) => {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
};

// Create a new user
const createUser = async(name, email) => {
    const result = await pool.query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *', [name, email]
    );
    return result.rows[0];
};

// Update user
const updateUser = async(id, name, email) => {
    const result = await pool.query(
        'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *', [name, email, id]
    );
    return result.rows[0];
};

// Delete user
const deleteUser = async(id) => {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};