const express = require('express');
const router = express.Router();
const {
    getProjects,
    getProjectById,
    getProjectWithTasks,
    createProject,
    updateProject,
    deleteProject
} = require('../controllers/projectsController');

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.get('/:id/tasks', getProjectWithTasks);
router.post('/', createProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;