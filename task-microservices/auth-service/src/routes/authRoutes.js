const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (token validated by API Gateway)
router.get('/profile', getProfile);

module.exports = router;

