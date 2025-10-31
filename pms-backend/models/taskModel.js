const pool = require('../config/db');

const getTasksByProjectId = async(project_id) => {
    const result = await pool.query('SELECT * FROM tasks WHERE project_id = $1 ORDER BY task_id ASC', [project_id]);
    return result.rows;
};

const createTask = async(project_id, title, description, status, assigned_to, due_date) => {
    const result = await pool.query(
        'INSERT INTO tasks (project_id, title, description, status, assigned_to, due_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [project_id, title, description, status || 'todo', assigned_to, due_date]
    );
    return result.rows[0];
};

const updateTask = async(id, title, description, status, assigned_to, due_date) => {
    const result = await pool.query(
        'UPDATE tasks SET title=$1, description=$2, status=$3, assigned_to=$4, due_date=$5 WHERE task_id=$6 RETURNING *', [title, description, status, assigned_to, due_date, id]
    );
    return result.rows[0];
};

const deleteTask = async(id) => {
    const result = await pool.query('DELETE FROM tasks WHERE task_id=$1 RETURNING *', [id]);
    return result.rows[0];
};

module.exports = {
    getTasksByProjectId,
    createTask,
    updateTask,
    deleteTask
};