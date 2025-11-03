const pool = require('../config/db');

// ==========================
// GET all tasks
// ==========================
const getTasks = async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tasks ORDER BY task_id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching tasks:', err.message);
        res.status(500).json({ error: 'Server error while fetching tasks' });
    }
};

// ==========================
// GET tasks by project ID
// ==========================
const getTasksByProjectId = async(req, res) => {
    const { project_id } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM tasks WHERE project_id = $1 ORDER BY task_id ASC', [project_id]
        );
        if (!result.rows.length) {
            return res.status(404).json({ message: 'No tasks found for this project' });
        }
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching tasks by project ID:', err.message);
        res.status(500).json({ error: 'Server error while fetching tasks for this project' });
    }
};

// ==========================
// CREATE a new task
// ==========================
const createTask = async(req, res) => {
    const { title, description, status, assigned_to, project_id } = req.body;
    try {
        if (!title || !project_id) {
            return res.status(400).json({ error: 'Title and project_id are required' });
        }

        const result = await pool.query(
            `INSERT INTO tasks (title, description, status, assigned_to, project_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`, [title, description || '', status || 'pending', assigned_to || null, project_id]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating task:', err.message);
        res.status(500).json({ error: 'Server error while creating task' });
    }
};

// ==========================
// UPDATE a task
// ==========================
const updateTask = async(req, res) => {
    const { id } = req.params;
    const { title, description, status, assigned_to } = req.body;
    try {
        const result = await pool.query(
            `UPDATE tasks
             SET title=$1, description=$2, status=$3, assigned_to=$4
             WHERE task_id=$5
             RETURNING *`, [title, description, status, assigned_to, id]
        );

        if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating task:', err.message);
        res.status(500).json({ error: 'Server error while updating task' });
    }
};

// ==========================
// DELETE a task
// ==========================
const deleteTask = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM tasks WHERE task_id=$1 RETURNING *', [id]
        );
        if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
        res.json({ message: 'Task deleted successfully', task: result.rows[0] });
    } catch (err) {
        console.error('Error deleting task:', err.message);
        res.status(500).json({ error: 'Server error while deleting task' });
    }
};

module.exports = {
    getTasks,
    getTasksByProjectId,
    createTask,
    updateTask,
    deleteTask
};