const express = require('express');
const { Task } = require('../models');
const { sendResponse, authenticateToken } = require('../utils');

const router = express.Router();

// GET /api/task-stats - Get task statistics for the current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('Task stats request received for user:', req.userId);
    const userId = req.userId;

    // Get all tasks for the user (assigned to or assigned by)
    const tasks = await Task.find({
      $or: [
        { assignedTo: userId },
        { assignedBy: userId }
      ]
    });

    console.log('Found tasks:', tasks.length);
    console.log('Task statuses:', tasks.map(t => t.status));

    // Calculate statistics
    const stats = {
      completed: tasks.filter(task => task.status === 'Complete').length,
      inProgress: tasks.filter(task => task.status === 'in progress').length,
      pending: tasks.filter(task => task.status === 'pending').length,
      total: tasks.length
    };

    console.log('Calculated stats:', stats);
    sendResponse(res, 200, 'Task statistics retrieved successfully', stats);
  } catch (error) {
    console.error('Error fetching task statistics:', error);
    sendResponse(res, 500, 'Error fetching task statistics', null);
  }
});

module.exports = router;