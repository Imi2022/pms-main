const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

// Fetch notifications for a user
router.get('/', notificationController.getNotifications);

// Mark all notifications as read
router.put('/mark-read', notificationController.markAsRead);

// Create a new notification
router.post('/', notificationController.createNotification);

module.exports = router;
a