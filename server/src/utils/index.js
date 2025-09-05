const jwt = require('jsonwebtoken');
const { jwtConfig } = require('../config');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
};

// Verify JWT token
const verifyToken = (token) => {
  return jwt.verify(token, jwtConfig.secret);
};

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = verifyToken(token);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Pagination helper
const getPagination = (page, size) => {
  const limit = size ? +size : 10;
  const offset = page ? page * limit : 0;

  return { limit, offset };
};

// Response helper
const sendResponse = (res, statusCode, message, data = null) => {
  const response = { 
    success: statusCode >= 200 && statusCode < 300,
    message 
  };
  if (data) response.data = data;
  return res.status(statusCode).json(response);
};

// Error handler
const handleError = (res, error, message = 'Internal server error') => {
  console.error(error);
  return res.status(500).json({ message, error: error.message });
};

module.exports = {
  generateToken,
  verifyToken,
  authenticateToken,
  getPagination,
  sendResponse,
  handleError
};