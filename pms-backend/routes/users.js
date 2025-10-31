const express = require('express');
const router = express.Router();
const { getUsers, addUser, updateUser, deleteUser } = require('../controllers/usersController');

// GET all users
router.get('/', getUsers);

// POST create user
router.post('/', addUser);

// PUT update user by id
router.put('/:id', updateUser);

// DELETE user by id
router.delete('/:id', deleteUser);

module.exports = router;