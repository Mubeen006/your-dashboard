const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Task, User } = require('../models');
const { authenticateToken, getPagination, sendResponse, handleError } = require('../utils');

const router = express.Router();

// Get all tasks with pagination, search, and filters
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 0 }).withMessage('Page must be a non-negative integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('status').optional().isIn(['pending', 'in progress', 'Complete', 'Closed', 'paused']).withMessage('Invalid status'),
  query('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { page = 0, limit = 10, search, status, priority, assignedBy } = req.query;
    const { limit: pageLimit, offset } = getPagination(page, limit);

    // Build query - show tasks assigned TO user OR assigned BY user
    const query = { 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedBy) query.assignedBy = assignedBy;

    // Get tasks with pagination
    const tasks = await Task.find(query)
      .populate('assignedBy', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(pageLimit)
      .skip(offset);

    const total = await Task.countDocuments(query);

    // Format tasks for frontend
    const formattedTasks = tasks.map(task => ({
      id: task._id,
      name: task.name,
      description: task.description,
      assignedBy: task.assignedBy ? `${task.assignedBy.firstName} ${task.assignedBy.lastName}` : 'Unknown',
      assignedToName: task.assignedTo ? `${task.assignedTo.firstName} ${task.assignedTo.lastName}` : 'Unassigned',
      status: task.status,
      progress: task.progress,
      priority: task.priority,
      date: task.dueDate.toISOString().split('T')[0],
      dueDate: task.dueDate,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      assignedTo: task.assignedTo,
      assignedByObj: task.assignedBy
    }));

    sendResponse(res, 200, 'Tasks retrieved successfully', {
      tasks: formattedTasks,
      pagination: {
        total,
        page: parseInt(page),
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit)
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to get tasks');
  }
});

// Get single task
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, assignedTo: req.userId })
      .populate('assignedBy', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('comments.user', 'firstName lastName');

    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    sendResponse(res, 200, 'Task retrieved successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to get task');
  }
});

// Create new task
router.post('/', authenticateToken, [
  body('name').trim().notEmpty().withMessage('Task name is required'),
  body('description').optional().trim(),
  body('assignedTo').isMongoId().withMessage('Valid assigned user ID is required'),
  body('dueDate').isISO8601().withMessage('Valid due date is required'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('category').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { name, description, assignedTo, dueDate, priority, category } = req.body;

    // Verify assigned user exists
    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return sendResponse(res, 400, 'Assigned user not found');
    }

    const task = new Task({
      name,
      description,
      assignedBy: req.userId,
      assignedTo,
      dueDate,
      priority: priority || 'medium',
      category: category || 'general'
    });

    await task.save();
    await task.populate('assignedBy', 'firstName lastName email');
    await task.populate('assignedTo', 'firstName lastName email');

    sendResponse(res, 201, 'Task created successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to create task');
  }
});

// Update task
router.put('/:id', authenticateToken, [
  body('name').optional().trim().notEmpty().withMessage('Task name cannot be empty'),
  body('description').optional().trim(),
  body('assignedTo').optional().isMongoId().withMessage('Valid assigned user ID is required'),
  body('dueDate').optional().isISO8601().withMessage('Valid due date is required'),
  body('status').optional().isIn(['pending', 'in progress', 'Complete', 'Closed', 'paused']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('progress').optional().isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100'),
  body('category').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const task = await Task.findOne({ 
      _id: req.params.id, 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    });
    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    // If assignedTo is being updated, verify the user exists
    if (req.body.assignedTo && req.body.assignedTo !== task.assignedTo.toString()) {
      const assignedUser = await User.findById(req.body.assignedTo);
      if (!assignedUser) {
        return sendResponse(res, 400, 'Assigned user not found');
      }
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        task[key] = req.body[key];
      }
    });

    await task.save();
    await task.populate('assignedBy', 'firstName lastName email');
    await task.populate('assignedTo', 'firstName lastName email');

    sendResponse(res, 200, 'Task updated successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to update task');
  }
});

// Update task status
router.patch('/:id/status', authenticateToken, [
  body('status').isIn(['pending', 'in progress', 'Complete', 'Closed', 'paused']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const task = await Task.findOne({ 
      _id: req.params.id, 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    });
    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    task.status = req.body.status;
    await task.save();

    sendResponse(res, 200, 'Task status updated successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to update task status');
  }
});

// Complete task
router.patch('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({ 
      _id: req.params.id, 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    });
    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    task.status = 'Complete';
    task.progress = 100;
    await task.save();

    sendResponse(res, 200, 'Task completed successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to complete task');
  }
});

// Delete task
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({ 
      _id: req.params.id, 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    });
    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    await Task.findByIdAndDelete(req.params.id);
    sendResponse(res, 200, 'Task deleted successfully');
  } catch (error) {
    handleError(res, error, 'Failed to delete task');
  }
});

// Add comment to task
router.post('/:id/comments', authenticateToken, [
  body('text').trim().notEmpty().withMessage('Comment text is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const task = await Task.findOne({ 
      _id: req.params.id, 
      $or: [
        { assignedTo: req.userId },
        { assignedBy: req.userId }
      ]
    });
    if (!task) {
      return sendResponse(res, 404, 'Task not found');
    }

    task.comments.push({
      user: req.userId,
      text: req.body.text
    });

    await task.save();
    await task.populate('comments.user', 'firstName lastName');

    sendResponse(res, 201, 'Comment added successfully', { task });
  } catch (error) {
    handleError(res, error, 'Failed to add comment');
  }
});

module.exports = router;