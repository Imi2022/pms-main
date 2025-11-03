const pool = require('../config/db');

// ------------------- PROJECT USER ROLES ------------------- //

// GET all users assigned to projects with roles
const getProjectUserRoles = async(req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT pur.id AS project_user_role_id,
                   u.user_id AS user_id, u.full_name AS user_name, u.email,
                   p.project_id, p.title AS project_name,
                   r.role_id, r.role_name
            FROM project_user_roles pur
            JOIN users u ON pur.user_id = u.user_id
            JOIN projects p ON pur.project_id = p.project_id
            JOIN roles r ON pur.role_id = r.role_id
            ORDER BY p.project_id, u.user_id
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// POST assign a user to a project with a role
const assignUserToProject = async(req, res) => {
    const { userId, projectId, roleId } = req.body;

    if (!userId || !projectId || !roleId) {
        return res.status(400).json({ error: 'userId, projectId, and roleId are required' });
    }

    try {
        // Check if the assignment already exists
        const existing = await pool.query(
            'SELECT * FROM project_user_roles WHERE user_id=$1 AND project_id=$2', [userId, projectId]
        );
        if (existing.rows.length > 0) {
            return res.status(409).json({ error: 'User already assigned to this project' });
        }

        const { rows } = await pool.query(
            'INSERT INTO project_user_roles (user_id, project_id, role_id) VALUES ($1, $2, $3) RETURNING id AS project_user_role_id', [userId, projectId, roleId]
        );

        res.status(201).json({ message: 'User assigned to project successfully', assignment: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// PUT update a user’s role in a project
const updateUserProjectRole = async(req, res) => {
    const { id } = req.params; // project_user_role_id
    const { roleId } = req.body;

    if (!roleId) return res.status(400).json({ error: 'roleId is required' });

    try {
        const { rows } = await pool.query(
            'UPDATE project_user_roles SET role_id=$1 WHERE id=$2 RETURNING id AS project_user_role_id, user_id, project_id, role_id', [roleId, id]
        );

        if (!rows.length) return res.status(404).json({ error: 'Assignment not found' });

        res.json({ message: 'Project role updated successfully', assignment: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

// DELETE remove a user from a project
const removeUserFromProject = async(req, res) => {
    const { id } = req.params; // project_user_role_id

    try {
        const { rows } = await pool.query(
            'DELETE FROM project_user_roles WHERE id=$1 RETURNING id AS project_user_role_id, user_id, project_id, role_id', [id]
        );

        if (!rows.length) return res.status(404).json({ error: 'Assignment not found' });

        res.json({ message: 'User removed from project successfully', assignment: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
};

module.exports = {
    getProjectUserRoles,
    assignUserToProject,
    updateUserProjectRole,
    removeUserFromProject,
};