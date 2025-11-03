const pool = require('../config/db'); // Make sure db.js is in config/

// ---------- HELPER: compute project status ----------
const computeStatus = (start_date, end_date, approved_by) => {
    const today = new Date();
    const start = start_date ? new Date(start_date) : null;
    const end = end_date ? new Date(end_date) : null;

    // If not approved and past end date → delayed
    if (!approved_by && end && today > end) return "delayed";

    if (!start) return "pending";
    if (today < start) return "pending";
    if (end && today > end) return "completed";
    return "in-progress";
};

// ==============================
// GET all projects
// ==============================
const getProjects = async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM projects ORDER BY project_id ASC');
        const projects = result.rows.map(p => ({
            ...p,
            status: computeStatus(p.start_date, p.end_date, p.approved_by)
        }));
        res.json(projects);
    } catch (err) {
        console.error('Error fetching projects:', err.message);
        res.status(500).json({ error: 'Server error while fetching projects' });
    }
};

// ==============================
// GET a single project by ID
// ==============================
const getProjectById = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
        if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });

        const p = result.rows[0];
        p.status = computeStatus(p.start_date, p.end_date, p.approved_by);
        res.json(p);
    } catch (err) {
        console.error('Error fetching project:', err.message);
        res.status(500).json({ error: 'Server error while fetching project' });
    }
};

// ==============================
// GET a project with all tasks
// ==============================
const getProjectWithTasks = async(req, res) => {
    const { id } = req.params;
    try {
        const projectResult = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
        if (!projectResult.rows.length) return res.status(404).json({ error: 'Project not found' });

        const project = projectResult.rows[0];
        project.status = computeStatus(project.start_date, project.end_date, project.approved_by);

        const tasksResult = await pool.query('SELECT * FROM tasks WHERE project_id = $1', [id]);

        res.json({...project, tasks: tasksResult.rows });
    } catch (err) {
        console.error('Error fetching project with tasks:', err.message);
        res.status(500).json({ error: 'Server error while fetching project and tasks' });
    }
};

// ==============================
// CREATE a new project
// ==============================
const createProject = async(req, res) => {
    try {
        const { title, description, start_date, end_date, created_by, approved_by } = req.body;

        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }

        const status = computeStatus(start_date, end_date, approved_by);

        const result = await pool.query(
            `INSERT INTO projects (title, description, start_date, end_date, status, created_by, approved_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`, [title, description, start_date || null, end_date || null, status, created_by || 1, approved_by || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating project:', err.message);
        res.status(500).json({ error: 'Server error while creating project' });
    }
};

// ==============================
// UPDATE a project
// ==============================
const updateProject = async(req, res) => {
    const { id } = req.params;
    const { title, description, start_date, end_date, approved_by } = req.body;
    try {
        const status = computeStatus(start_date, end_date, approved_by);

        const result = await pool.query(
            `UPDATE projects
             SET title=$1, description=$2, start_date=$3, end_date=$4, status=$5, approved_by=$6
             WHERE project_id=$7
             RETURNING *`, [title, description, start_date || null, end_date || null, status, approved_by || null, id]
        );

        if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating project:', err.message);
        res.status(500).json({ error: 'Server error while updating project' });
    }
};

// ==============================
// DELETE a project
// ==============================
const deleteProject = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM projects WHERE project_id=$1 RETURNING *', [id]);
        if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
        res.json({ message: 'Project deleted successfully', project: result.rows[0] });
    } catch (err) {
        console.error('Error deleting project:', err.message);
        res.status(500).json({ error: 'Server error while deleting project' });
    }
};

module.exports = {
    getProjects,
    getProjectById,
    getProjectWithTasks,
    createProject,
    updateProject,
    deleteProject
};