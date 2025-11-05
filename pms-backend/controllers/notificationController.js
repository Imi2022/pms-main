const Notification = require('../models/notificationModel');

// GET /api/notifications?userId=1
const getNotifications = async(req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: "userId is required" });

    try {
        const notifications = await Notification.getNotificationsByUser(userId);
        res.json(notifications);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch notifications" });
    }
};

// PUT /api/notifications/mark-read
const markAsRead = async(req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "userId is required" });

    try {
        const updated = await Notification.markNotificationsAsRead(userId);
        res.json({ success: true, updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to mark notifications as read" });
    }
};

// POST /api/notifications
const createNotification = async(req, res) => {
    const { userId, message } = req.body;
    if (!userId || !message) return res.status(400).json({ error: "userId and message are required" });

    try {
        const notification = await Notification.createNotification(userId, message);

        // Emit real-time notification via Socket.IO
        const io = req.app.get('io');
        if (io) io.to(`user_${userId}`).emit('newNotification', notification);

        res.status(201).json(notification);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create notification" });
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    createNotification
};