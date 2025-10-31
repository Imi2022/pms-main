const pool = require('../config/db');

// GET all tasks
const getTasks = async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tasks ORDER BY task_id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching tasks' });
    }
};

// CREATE a task
const createTask = async(req, res) => {
    const { title, description, status, assigned_to, due_date, project_id } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO tasks (title, description, status, assigned_to, due_date, project_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [title, description, status || 'pending', assigned_to, due_date, project_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while creating task' });
    }
};

// UPDATE a task
const updateTask = async(req, res) => {
    const { id } = req.params;
    const { title, description, status, assigned_to, due_date } = req.body;
    try {
        const result = await pool.query(
            'UPDATE tasks SET title=$1, description=$2, status=$3, assigned_to=$4, due_date=$5 WHERE task_id=$6 RETURNING *', [title, description, status, assigned_to, due_date, id]
        );
        if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while updating task' });
    }
};

// DELETE a task
const deleteTask = async(req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM tasks WHERE task_id=$1 RETURNING *', [id]
        );
        if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
        res.json({ message: 'Task deleted successfully', task: result.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while deleting task' });
    }
};

module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask
};