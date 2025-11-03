const pool = require('../config/db');

// GET roles assigned to a user
const getUserRoles = async(req, res) => {
    const { userId } = req.params;
    try {
        const { rows } = await pool.query(`
            SELECT r.role_id AS id, r.role_name AS name
            FROM roles r
            JOIN user_roles ur ON r.role_id = ur.role_id
            WHERE ur.user_id = $1
        `, [userId]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// POST assign roles to a user
const assignRolesToUser = async(req, res) => {
    const { userId } = req.params;
    const { roleIds } = req.body;

    if (!Array.isArray(roleIds)) return res.status(400).json({ error: 'roleIds must be an array' });

    try {
        // Delete old roles
        await pool.query('DELETE FROM user_roles WHERE user_id=$1', [userId]);

        // Assign new roles
        const promises = roleIds.map(roleId =>
            pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userId, roleId])
        );
        await Promise.all(promises);

        res.json({ message: 'Roles assigned successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// DELETE a role from a user
const removeRoleFromUser = async(req, res) => {
    const { userId, roleId } = req.params;
    try {
        await pool.query('DELETE FROM user_roles WHERE user_id=$1 AND role_id=$2', [userId, roleId]);
        res.json({ message: 'Role removed from user successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

module.exports = {
    getUserRoles,
    assignRolesToUser,
    removeRoleFromUser
};