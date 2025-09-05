const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Reminder } = require('../models');
const { authenticateToken, getPagination, sendResponse, handleError } = require('../utils');

const router = express.Router();

// Get reminders with pagination and filters
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 0 }).withMessage('Page must be a non-negative integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('status').optional().isIn(['Pending', 'Completed', 'Snoozed', 'Overdue']).withMessage('Invalid status'),
  query('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  query('category').optional().isIn(['meeting', 'task', 'deadline', 'event', 'personal', 'work']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { page = 0, limit = 10, search, status, priority, category } = req.query;
    const { limit: pageLimit, offset } = getPagination(page, limit);

    // Build query
    const query = { user: req.userId };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    // Get reminders with pagination
    const reminders = await Reminder.find(query)
      .populate('relatedTask', 'name')
      .populate('relatedMeeting', 'title')
      .sort({ dueDate: 1, dueTime: 1 })
      .limit(pageLimit)
      .skip(offset);

    const total = await Reminder.countDocuments(query);

    // Format reminders for frontend
    const formattedReminders = reminders.map(reminder => ({
      id: reminder._id,
      name: reminder.name,
      description: reminder.description,
      date: reminder.dueDate.toISOString().split('T')[0],
      time: reminder.dueTime.split(':').slice(0, 2).join(':'),
      period: parseInt(reminder.dueTime.split(':')[0]) >= 12 ? 'PM' : 'AM',
      status: reminder.status,
      priority: reminder.priority,
      category: reminder.category,
      createdAt: reminder.createdAt.toISOString().split('T')[0],
      isRecurring: reminder.isRecurring,
      tags: reminder.tags
    }));

    sendResponse(res, 200, 'Reminders retrieved successfully', {
      reminders: formattedReminders,
      pagination: {
        total,
        page: parseInt(page),
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit)
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to get reminders');
  }
});

// Get single reminder
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.userId })
      .populate('relatedTask', 'name description')
      .populate('relatedMeeting', 'title description');

    if (!reminder) {
      return sendResponse(res, 404, 'Reminder not found');
    }

    sendResponse(res, 200, 'Reminder retrieved successfully', { reminder });
  } catch (error) {
    handleError(res, error, 'Failed to get reminder');
  }
});

// Create new reminder
router.post('/', authenticateToken, [
  body('name').trim().notEmpty().withMessage('Reminder name is required'),
  body('description').optional().trim(),
  body('dueDate').isISO8601().withMessage('Valid due date is required'),
  body('dueTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format required (HH:MM)'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('category').optional().isIn(['meeting', 'task', 'deadline', 'event', 'personal', 'work']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const {
      name,
      description,
      dueDate,
      dueTime,
      priority = 'medium',
      category = 'task',
      isRecurring = false,
      recurrencePattern,
      tags = [],
      relatedTask,
      relatedMeeting
    } = req.body;

    const reminder = new Reminder({
      name,
      description,
      user: req.userId,
      dueDate,
      dueTime,
      priority,
      category,
      isRecurring,
      recurrencePattern,
      tags,
      relatedTask,
      relatedMeeting
    });

    await reminder.save();

    sendResponse(res, 201, 'Reminder created successfully', { reminder });
  } catch (error) {
    handleError(res, error, 'Failed to create reminder');
  }
});

// Update reminder
router.put('/:id', authenticateToken, [
  body('name').optional().trim().notEmpty().withMessage('Reminder name cannot be empty'),
  body('description').optional().trim(),
  body('dueDate').optional().isISO8601().withMessage('Valid due date is required'),
  body('dueTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format required (HH:MM)'),
  body('status').optional().isIn(['Pending', 'Completed', 'Snoozed', 'Overdue']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('category').optional().isIn(['meeting', 'task', 'deadline', 'event', 'personal', 'work']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.userId });
    if (!reminder) {
      return sendResponse(res, 404, 'Reminder not found');
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        reminder[key] = req.body[key];
      }
    });

    await reminder.save();
    sendResponse(res, 200, 'Reminder updated successfully', { reminder });
  } catch (error) {
    handleError(res, error, 'Failed to update reminder');
  }
});

// Mark reminder as completed
router.patch('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.userId });
    if (!reminder) {
      return sendResponse(res, 404, 'Reminder not found');
    }

    reminder.status = 'Completed';
    reminder.completedAt = new Date();
    await reminder.save();

    sendResponse(res, 200, 'Reminder marked as completed', { reminder });
  } catch (error) {
    handleError(res, error, 'Failed to complete reminder');
  }
});

// Snooze reminder
router.patch('/:id/snooze', authenticateToken, [
  body('snoozeUntil').isISO8601().withMessage('Valid snooze date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.userId });
    if (!reminder) {
      return sendResponse(res, 404, 'Reminder not found');
    }

    reminder.status = 'Snoozed';
    reminder.snoozeUntil = new Date(req.body.snoozeUntil);
    await reminder.save();

    sendResponse(res, 200, 'Reminder snoozed successfully', { reminder });
  } catch (error) {
    handleError(res, error, 'Failed to snooze reminder');
  }
});

// Delete reminder
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.userId });
    if (!reminder) {
      return sendResponse(res, 404, 'Reminder not found');
    }

    await Reminder.findByIdAndDelete(req.params.id);
    sendResponse(res, 200, 'Reminder deleted successfully');
  } catch (error) {
    handleError(res, error, 'Failed to delete reminder');
  }
});

// Get reminder statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const stats = await Reminder.aggregate([
      { $match: { user: req.userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      total: 0,
      pending: 0,
      completed: 0,
      snoozed: 0,
      overdue: 0
    };

    stats.forEach(stat => {
      formattedStats.total += stat.count;
      formattedStats[stat._id.toLowerCase()] = stat.count;
    });

    sendResponse(res, 200, 'Reminder statistics retrieved successfully', { stats: formattedStats });
  } catch (error) {
    handleError(res, error, 'Failed to get reminder statistics');
  }
});

module.exports = router;