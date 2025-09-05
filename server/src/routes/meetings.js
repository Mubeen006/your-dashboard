const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Meeting, User } = require('../models');
const { authenticateToken, getPagination, sendResponse, handleError } = require('../utils');

const router = express.Router();

// Get meetings with filters
router.get('/', authenticateToken, [
  query('date').optional().isISO8601().withMessage('Valid date is required'),
  query('page').optional().isInt({ min: 0 }).withMessage('Page must be a non-negative integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const { date, page = 0, limit = 10, status } = req.query;
    const { limit: pageLimit, offset } = getPagination(page, limit);

    // Build query - user is either organizer or attendee
    const query = {
      $or: [
        { organizer: req.userId },
        { 'attendees.user': req.userId }
      ]
    };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (status) query.status = status;

    const meetings = await Meeting.find(query)
      .populate('organizer', 'firstName lastName email')
      .populate('attendees.user', 'firstName lastName email')
      .sort({ date: 1, startTime: 1 })
      .limit(pageLimit)
      .skip(offset);

    const total = await Meeting.countDocuments(query);

    // Format meetings for frontend
    const formattedMeetings = meetings.map(meeting => ({
      id: meeting._id,
      title: meeting.title,
      description: meeting.description,
      date: meeting.date.toISOString().split('T')[0],
      time: meeting.startTime,
      period: meeting.startTime.includes('AM') || meeting.startTime.includes('PM') ? 
        meeting.startTime.slice(-2) : 'AM',
      duration: meeting.duration,
      attendees: meeting.attendees.map(att => att.user ? `${att.user.firstName} ${att.user.lastName}` : 'Unknown'),
      status: meeting.status === 'scheduled' ? 'upcoming' : meeting.status,
      type: meeting.type,
      location: meeting.location,
      meetingLink: meeting.meetingLink,
      organizer: meeting.organizer ? `${meeting.organizer.firstName} ${meeting.organizer.lastName}` : 'Unknown'
    }));

    sendResponse(res, 200, 'Meetings retrieved successfully', {
      meetings: formattedMeetings,
      pagination: {
        total,
        page: parseInt(page),
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit)
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to get meetings');
  }
});

// Get single meeting
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      $or: [
        { organizer: req.userId },
        { 'attendees.user': req.userId }
      ]
    })
    .populate('organizer', 'firstName lastName email')
    .populate('attendees.user', 'firstName lastName email')
    .populate('agenda.presenter', 'firstName lastName');

    if (!meeting) {
      return sendResponse(res, 404, 'Meeting not found');
    }

    sendResponse(res, 200, 'Meeting retrieved successfully', { meeting });
  } catch (error) {
    handleError(res, error, 'Failed to get meeting');
  }
});

// Create new meeting
router.post('/', authenticateToken, [
  body('title').trim().notEmpty().withMessage('Meeting title is required'),
  body('description').optional().trim(),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('attendees').optional().isArray().withMessage('Attendees must be an array'),
  body('type').optional().isIn(['meeting', 'presentation', 'review', 'standup', 'interview', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const {
      title,
      description,
      date,
      startTime,
      endTime,
      duration,
      attendees = [],
      location,
      meetingLink,
      type = 'meeting',
      priority = 'medium'
    } = req.body;

    // Validate attendees exist
    if (attendees.length > 0) {
      const validAttendees = await User.find({ _id: { $in: attendees } });
      if (validAttendees.length !== attendees.length) {
        return sendResponse(res, 400, 'Some attendees not found');
      }
    }

    const meeting = new Meeting({
      title,
      description,
      date,
      startTime,
      endTime,
      duration,
      organizer: req.userId,
      attendees: attendees.map(userId => ({ user: userId })),
      location,
      meetingLink,
      type,
      priority
    });

    await meeting.save();
    await meeting.populate('organizer', 'firstName lastName email');
    await meeting.populate('attendees.user', 'firstName lastName email');

    sendResponse(res, 201, 'Meeting created successfully', { meeting });
  } catch (error) {
    handleError(res, error, 'Failed to create meeting');
  }
});

// Update meeting
router.put('/:id', authenticateToken, [
  body('title').optional().trim().notEmpty().withMessage('Meeting title cannot be empty'),
  body('description').optional().trim(),
  body('date').optional().isISO8601().withMessage('Valid date is required'),
  body('startTime').optional().notEmpty().withMessage('Start time cannot be empty'),
  body('endTime').optional().notEmpty().withMessage('End time cannot be empty'),
  body('duration').optional().isInt({ min: 1 }).withMessage('Duration must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const meeting = await Meeting.findOne({ _id: req.params.id, organizer: req.userId });
    if (!meeting) {
      return sendResponse(res, 404, 'Meeting not found or you are not the organizer');
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'attendees') {
        meeting[key] = req.body[key];
      }
    });

    // Handle attendees update separately
    if (req.body.attendees) {
      const validAttendees = await User.find({ _id: { $in: req.body.attendees } });
      if (validAttendees.length !== req.body.attendees.length) {
        return sendResponse(res, 400, 'Some attendees not found');
      }
      meeting.attendees = req.body.attendees.map(userId => ({ user: userId }));
    }

    await meeting.save();
    await meeting.populate('organizer', 'firstName lastName email');
    await meeting.populate('attendees.user', 'firstName lastName email');

    sendResponse(res, 200, 'Meeting updated successfully', { meeting });
  } catch (error) {
    handleError(res, error, 'Failed to update meeting');
  }
});

// Update meeting status
router.patch('/:id/status', authenticateToken, [
  body('status').isIn(['scheduled', 'ongoing', 'completed', 'cancelled', 'postponed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const meeting = await Meeting.findOne({ _id: req.params.id, organizer: req.userId });
    if (!meeting) {
      return sendResponse(res, 404, 'Meeting not found or you are not the organizer');
    }

    meeting.status = req.body.status;
    await meeting.save();

    sendResponse(res, 200, 'Meeting status updated successfully', { meeting });
  } catch (error) {
    handleError(res, error, 'Failed to update meeting status');
  }
});

// Respond to meeting invitation
router.patch('/:id/respond', authenticateToken, [
  body('response').isIn(['accepted', 'declined', 'tentative']).withMessage('Invalid response')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
    }

    const meeting = await Meeting.findOne({
      _id: req.params.id,
      'attendees.user': req.userId
    });

    if (!meeting) {
      return sendResponse(res, 404, 'Meeting not found or you are not invited');
    }

    // Update attendee response
    const attendee = meeting.attendees.find(att => att.user.toString() === req.userId);
    if (attendee) {
      attendee.status = req.body.response;
      attendee.responseAt = new Date();
    }

    await meeting.save();
    sendResponse(res, 200, 'Response updated successfully', { meeting });
  } catch (error) {
    handleError(res, error, 'Failed to update response');
  }
});

// Delete meeting
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ _id: req.params.id, organizer: req.userId });
    if (!meeting) {
      return sendResponse(res, 404, 'Meeting not found or you are not the organizer');
    }

    await Meeting.findByIdAndDelete(req.params.id);
    sendResponse(res, 200, 'Meeting deleted successfully');
  } catch (error) {
    handleError(res, error, 'Failed to delete meeting');
  }
});

module.exports = router;