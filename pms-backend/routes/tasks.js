const express = require('express');
const router = express.Router();
const {
    getTasks,
    getTasksByProjectId,
    createTask,
    updateTask,
    deleteTask
} = require('../controllers/tasksController');

// All tasks
router.get('/', getTasks);

// Tasks by specific project
router.get('/project/:project_id', getTasksByProjectId);

// Create new task
router.post('/', createTask);

// Update existing task
router.put('/:id', updateTask);

// Delete task
router.delete('/:id', deleteTask);

module.exports = router;