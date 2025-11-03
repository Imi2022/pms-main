const pool = require('../config/db');

// ---------- HELPER: compute project status ----------
const computeStatus = (start_date, end_date, approved_at) => {
    const today = new Date();
    const start = start_date ? new Date(start_date) : null;
    const end = end_date ? new Date(end_date) : null;

    if (!approved_at) return "pending"; // Not approved yet
    if (end && today > end) return "delayed"; // Past end date
    if (start && today < start) return "pending"; // Before start date
    return "in-progress"; // Approved & ongoing
};

// ---------- GET all projects ----------
const getAllProjects = async() => {
    const result = await pool.query('SELECT * FROM projects ORDER BY project_id ASC');
    return result.rows;
};

// ---------- GET project by ID ----------
const getProjectById = async(id) => {
    const result = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
    return result.rows[0];
};

// ---------- CREATE new project ----------
const createProject = async(title, description, start_date, end_date, created_by) => {
    const result = await pool.query(
        `INSERT INTO projects (title, description, start_date, end_date, created_by, status)
         VALUES ($1, $2, $3, $4, $5, 'pending')
         RETURNING *`, [title, description, start_date || null, end_date || null, created_by]
    );
    return result.rows[0];
};

// ---------- APPROVE project (by project manager) ----------
const approveProject = async(id, approved_by) => {
    const projectResult = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
    const project = projectResult.rows[0];
    if (!project) return null;

    const status = computeStatus(project.start_date, project.end_date, new Date());

    const result = await pool.query(
        `UPDATE projects
         SET approved_by = $1,
             approved_at = NOW(),
             status = $2
         WHERE project_id = $3
         RETURNING *`, [approved_by, status, id]
    );

    return result.rows[0];
};

// ---------- UPDATE project ----------
const updateProject = async(id, title, description, start_date, end_date, approved_at) => {
    const status = computeStatus(start_date, end_date, approved_at);

    const result = await pool.query(
        `UPDATE projects
         SET title = $1, description = $2, start_date = $3, end_date = $4, status = $5
         WHERE project_id = $6
         RETURNING *`, [title, description, start_date || null, end_date || null, status, id]
    );
    return result.rows[0];
};

// ---------- DELETE project ----------
const deleteProject = async(id) => {
    const result = await pool.query('DELETE FROM projects WHERE project_id = $1 RETURNING *', [id]);
    return result.rows[0];
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    approveProject,
    updateProject,
    deleteProject
};