const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  dueTime: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Snoozed', 'Overdue'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['meeting', 'task', 'deadline', 'event', 'personal', 'work'],
    default: 'task'
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurrencePattern: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly']
    },
    interval: Number,
    endDate: Date
  },
  snoozeUntil: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationSettings: {
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    },
    advanceNotice: {
      type: Number, // minutes before due time
      default: 15
    }
  },
  relatedTask: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  relatedMeeting: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meeting'
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Update status based on due date
reminderSchema.pre('save', function(next) {
  const now = new Date();
  const dueDateTime = new Date(this.dueDate);
  
  if (this.status === 'Completed') {
    if (!this.completedAt) {
      this.completedAt = new Date();
    }
  } else if (this.status === 'Snoozed') {
    // Keep snoozed status until snooze time expires
    if (this.snoozeUntil && now > this.snoozeUntil) {
      this.status = now > dueDateTime ? 'Overdue' : 'Pending';
    }
  } else if (this.status !== 'Completed' && now > dueDateTime) {
    this.status = 'Overdue';
  }
  
  next();
});

// Index for better query performance
reminderSchema.index({ user: 1, dueDate: 1 });
reminderSchema.index({ status: 1, dueDate: 1 });
reminderSchema.index({ category: 1, user: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);