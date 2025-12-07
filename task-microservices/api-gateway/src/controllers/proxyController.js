const axios = require('axios');

const createProxyHandler = (serviceUrl) => {
  return async (req, res) => {
    try {
      const url = `${serviceUrl}${req.originalUrl.replace(/^\/api\/(auth|tasks|projects|notifications)/, '')}`;
      
      const headers = {
        'Content-Type': 'application/json',
        ...(req.headers['x-user-id'] && { 'x-user-id': req.headers['x-user-id'] }),
        ...(req.headers['x-user-email'] && { 'x-user-email': req.headers['x-user-email'] }),
        ...(req.headers.authorization && { 'authorization': req.headers.authorization })
      };

      const config = {
        method: req.method,
        url,
        headers,
        ...(req.body && Object.keys(req.body).length > 0 && { data: req.body }),
        ...(req.query && Object.keys(req.query).length > 0 && { params: req.query })
      };

      const response = await axios(config);
      
      res.status(response.status).json(response.data);
    } catch (error) {
      if (error.response) {
        res.status(error.response.status).json(error.response.data);
      } else if (error.request) {
        res.status(503).json({
          success: false,
          message: 'Service unavailable'
        });
      } else {
        res.status(500).json({
          success: false,
          message: error.message
        });
      }
    }
  };
};

const proxyToAuth = createProxyHandler(process.env.AUTH_SERVICE_URL);
const proxyToTasks = createProxyHandler(process.env.TASKS_SERVICE_URL);
const proxyToProjects = createProxyHandler(process.env.PROJECTS_SERVICE_URL);
const proxyToNotifications = createProxyHandler(process.env.NOTIFICATIONS_SERVICE_URL);

module.exports = {
  proxyToAuth,
  proxyToTasks,
  proxyToProjects,
  proxyToNotifications
};

