const pool = require('../config/db');
const { hashPassword } = require('../utils/hash');

// GET all users
const getUsers = async(req, res) => {
    try {
        const { rows } = await pool.query(
            'SELECT user_id AS id, full_name AS name, email, role FROM users'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// POST create new user
const addUser = async(req, res) => {
    const { name, email, password, role } = req.body || {};

    // ✅ Basic validation
    if (!name || !email || !password || !role) {
        return res
            .status(400)
            .json({ error: 'All fields are required: name, email, password, role' });
    }

    try {
        // ✅ Normalize role (avoid constraint error)
        const normalizedRole = role.toLowerCase();

        // ✅ Check if email already exists
        const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ error: 'Email already exists' });
        }

        // ✅ Hash password
        const hashedPassword = await hashPassword(password);

        // ✅ Insert new user
        const { rows } = await pool.query(
            `INSERT INTO users (full_name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id AS id, full_name AS name, email, role`, [name, email, hashedPassword, normalizedRole]
        );

        res.status(201).json({ message: 'User added successfully', user: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// PUT update user
const updateUser = async(req, res) => {
    const { id } = req.params;
    const { name, email, password, role } = req.body || {};

    // ✅ Validate fields
    if (!name || !email || !role) {
        return res
            .status(400)
            .json({ error: 'Fields required: name, email, role (password optional)' });
    }

    try {
        // ✅ Normalize role
        const normalizedRole = role.toLowerCase();

        // ✅ Check if user exists
        const userCheck = await pool.query('SELECT * FROM users WHERE user_id = $1', [id]);
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // ✅ Check for email conflict (another user using same email)
        const emailConflict = await pool.query(
            'SELECT * FROM users WHERE email = $1 AND user_id <> $2', [email, id]
        );
        if (emailConflict.rows.length > 0) {
            return res.status(409).json({ error: 'Email already in use by another user' });
        }

        // ✅ Update fields
        const hashedPassword = password ? await hashPassword(password) : null;

        const query = hashedPassword ?
            `UPDATE users
           SET full_name=$1, email=$2, password=$3, role=$4
           WHERE user_id=$5
           RETURNING user_id AS id, full_name AS name, email, role` :
            `UPDATE users
           SET full_name=$1, email=$2, role=$3
           WHERE user_id=$4
           RETURNING user_id AS id, full_name AS name, email, role`;

        const values = hashedPassword ? [name, email, hashedPassword, normalizedRole, id] : [name, email, normalizedRole, id];

        const { rows } = await pool.query(query, values);

        res.json({ message: 'User updated successfully', user: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// DELETE user
const deleteUser = async(req, res) => {
    const { id } = req.params;

    try {
        // ✅ Delete related tasks first
        await pool.query('DELETE FROM tasks WHERE assigned_to=$1', [id]);

        // ✅ Then delete the user
        const { rows } = await pool.query(
            `DELETE FROM users WHERE user_id=$1
       RETURNING user_id AS id, full_name AS name, email, role`, [id]
        );

        if (rows.length === 0)
            return res.status(404).json({ error: 'User not found' });

        res.json({ message: 'User deleted successfully', user: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

module.exports = { getUsers, addUser, updateUser, deleteUser };