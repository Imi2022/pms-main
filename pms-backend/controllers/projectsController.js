const pool = require('../config/db'); // Make sure db.js is in config/

// GET all projects
const getProjects = async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM projects ORDER BY project_id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching projects:', err.message);
        res.status(500).json({ error: 'Server error while fetching projects' });
    }
};

// GET a single project by ID
const getProjectById = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
        if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error fetching project:', err.message);
        res.status(500).json({ error: 'Server error while fetching project' });
    }
};

// GET a project with all tasks
const getProjectWithTasks = async(req, res) => {
    const { id } = req.params;
    try {
        const projectResult = await pool.query('SELECT * FROM projects WHERE project_id = $1', [id]);
        if (!projectResult.rows.length) return res.status(404).json({ error: 'Project not found' });

        const tasksResult = await pool.query('SELECT * FROM tasks WHERE project_id = $1', [id]);

        res.json({
            ...projectResult.rows[0],
            tasks: tasksResult.rows
        });
    } catch (err) {
        console.error('Error fetching project with tasks:', err.message);
        res.status(500).json({ error: 'Server error while fetching project and tasks' });
    }
};

// CREATE a new project

const createProject = async(req, res) => {
    try {
        const { title, description, status, created_by } = req.body;

        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }

        const result = await pool.query(
            `INSERT INTO projects (title, description, status, created_by)
             VALUES ($1, $2, $3, $4)
             RETURNING *`, [title, description, status || 'pending', created_by || 1]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating project:', err.message);
        res.status(500).json({ error: 'Server error while creating project' });
    }
};


// UPDATE a project
const updateProject = async(req, res) => {
    const { id } = req.params;
    const { title, description, status } = req.body;
    try {
        const result = await pool.query(
            'UPDATE projects SET title=$1, description=$2, status=$3 WHERE project_id=$4 RETURNING *', [title, description, status, id]
        );
        if (!result.rows.length) return res.status(404).json({ error: 'Project not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating project:', err.message);
        res.status(500).json({ error: 'Server error while updating project' });
    }
};

// DELETE a project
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