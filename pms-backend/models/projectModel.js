const pool = require('../config/db');

// Get all projects
const getAllProjects = async() => {
    const result = await pool.query('SELECT * FROM projects ORDER BY project_id ASC');
    return result.rows;
};

// Get a project by ID
const getProjectById = async(id) => {
    const result = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
    return result.rows[0];
};

// Create a new project
const createProject = async(title, description, status, created_by) => {
    const result = await pool.query(
        'INSERT INTO projects (title, description, status, created_by) VALUES ($1, $2, $3, $4) RETURNING *', [title, description, status, created_by]
    );
    return result.rows[0];
};

// Update project
const updateProject = async(id, title, description, status) => {
    const result = await pool.query(
        'UPDATE projects SET title = $1, description = $2, status = $3 WHERE project_id = $4 RETURNING *', [title, description, status, id]
    );
    return result.rows[0];
};

// Delete project
const deleteProject = async(id) => {
    const result = await pool.query('DELETE FROM projects WHERE project_id = $1 RETURNING *', [id]);
    return result.rows[0];
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};