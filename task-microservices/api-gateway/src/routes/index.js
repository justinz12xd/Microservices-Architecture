const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { 
  proxyToAuth, 
  proxyToTasks, 
  proxyToProjects, 
  proxyToNotifications 
} = require('../controllers/proxyController');

// Auth routes - no authentication required for register/login
router.all('/auth/register', proxyToAuth);
router.all('/auth/login', proxyToAuth);

// Auth routes - authentication required
router.all('/auth/profile', authMiddleware, proxyToAuth);
router.all('/auth/*', authMiddleware, proxyToAuth);

// Tasks routes - all require authentication
router.all('/tasks', authMiddleware, proxyToTasks);
router.all('/tasks/*', authMiddleware, proxyToTasks);

// Projects routes - all require authentication
router.all('/projects', authMiddleware, proxyToProjects);
router.all('/projects/*', authMiddleware, proxyToProjects);

// Notifications routes - all require authentication
router.all('/notifications', authMiddleware, proxyToNotifications);
router.all('/notifications/*', authMiddleware, proxyToNotifications);

module.exports = router;

