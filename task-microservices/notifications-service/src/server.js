const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-memory storage for notifications (simulated)
const notifications = [];

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'notifications-service' });
});

// @desc    Get all notifications for user
// @route   GET /
app.get('/', (req, res) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'User ID not provided'
    });
  }

  const userNotifications = notifications.filter(n => n.userId === userId);

  res.status(200).json({
    success: true,
    count: userNotifications.length,
    data: userNotifications
  });
});

// @desc    Create notification (simulate)
// @route   POST /
app.post('/', (req, res) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'User ID not provided'
    });
  }

  const { type, message, data } = req.body;

  if (!type || !message) {
    return res.status(400).json({
      success: false,
      message: 'Type and message are required'
    });
  }

  const notification = {
    id: `notif_${Date.now()}`,
    userId,
    type,
    message,
    data: data || {},
    read: false,
    createdAt: new Date().toISOString()
  };

  notifications.push(notification);

  // Simulate sending notification
  console.log(`[NOTIFICATION] Sent to user ${userId}: ${message}`);

  res.status(201).json({
    success: true,
    message: 'Notification created and sent (simulated)',
    data: notification
  });
});

// @desc    Mark notification as read
// @route   PUT /:id/read
app.put('/:id/read', (req, res) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'User ID not provided'
    });
  }

  const notification = notifications.find(
    n => n.id === req.params.id && n.userId === userId
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  notification.read = true;

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: notification
  });
});

// @desc    Delete notification
// @route   DELETE /:id
app.delete('/:id', (req, res) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: 'User ID not provided'
    });
  }

  const index = notifications.findIndex(
    n => n.id === req.params.id && n.userId === userId
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  notifications.splice(index, 1);

  res.status(200).json({
    success: true,
    message: 'Notification deleted'
  });
});

// @desc    Receive event (from other services)
// @route   POST /events
app.post('/events', (req, res) => {
  const { eventType, userId, data } = req.body;

  console.log(`[EVENT RECEIVED] Type: ${eventType}, User: ${userId}`);

  // Simulate processing event and creating notification
  let message = '';
  switch (eventType) {
    case 'TASK_CREATED':
      message = `New task created: ${data?.title || 'Unknown'}`;
      break;
    case 'TASK_COMPLETED':
      message = `Task completed: ${data?.title || 'Unknown'}`;
      break;
    case 'PROJECT_CREATED':
      message = `New project created: ${data?.name || 'Unknown'}`;
      break;
    default:
      message = `Event received: ${eventType}`;
  }

  if (userId) {
    const notification = {
      id: `notif_${Date.now()}`,
      userId,
      type: eventType,
      message,
      data: data || {},
      read: false,
      createdAt: new Date().toISOString()
    };

    notifications.push(notification);
    console.log(`[NOTIFICATION CREATED] ${message}`);
  }

  res.status(200).json({
    success: true,
    message: 'Event processed'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.listen(PORT, () => {
  console.log(`Notifications Service running on port ${PORT}`);
});

