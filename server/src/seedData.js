const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Task = require('./models/Task');
const Meeting = require('./models/Meeting');
const Reminder = require('./models/Reminder');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yourdash');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    await Meeting.deleteMany({});
    await Reminder.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
      },
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123'
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        password: 'password123'
      },
      {
        firstName: 'Harish',
        lastName: 'Chand',
        email: 'harish@example.com',
        password: 'password123'
      },
      {
        firstName: 'Chandarmukhi',
        lastName: 'Sharma',
        email: 'chandarmukhi@example.com',
        password: 'password123'
      }
    ]);

    console.log('Created users');

    // Create tasks
    const tasks = await Task.create([
      {
        name: 'PSD to HTML',
        description: 'Convert PSD design to responsive HTML/CSS',
        assignedBy: users[3]._id, // Harish Chand
        assignedTo: users[1]._id,
        status: 'in progress',
        priority: 'high',
        progress: 64,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      },
      {
        name: 'Stock Marketing',
        description: 'Complete stock marketing analysis',
        assignedBy: users[4]._id, // Chandarmukhi
        assignedTo: users[2]._id,
        status: 'Complete',
        priority: 'medium',
        progress: 100,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
      },
      {
        name: 'UI Design Review',
        description: 'Review and approve UI designs',
        assignedBy: users[1]._id,
        assignedTo: users[2]._id,
        status: 'pending',
        priority: 'low',
        progress: 0,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
      },
      {
        name: 'Database Optimization',
        description: 'Optimize database queries for better performance',
        assignedBy: users[0]._id,
        assignedTo: users[1]._id,
        status: 'in progress',
        priority: 'high',
        progress: 45,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) // 10 days from now
      },
      {
        name: 'API Documentation',
        description: 'Create comprehensive API documentation',
        assignedBy: users[0]._id,
        assignedTo: users[2]._id,
        status: 'pending',
        priority: 'medium',
        progress: 0,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
      },
      {
        name: 'System Architecture Review',
        description: 'Review and update system architecture documentation',
        assignedBy: users[1]._id,
        assignedTo: users[0]._id, // Assigned TO admin
        status: 'in progress',
        priority: 'high',
        progress: 30,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
      },
      {
        name: 'Security Audit',
        description: 'Conduct comprehensive security audit of the application',
        assignedBy: users[2]._id,
        assignedTo: users[0]._id, // Assigned TO admin
        status: 'pending',
        priority: 'high',
        progress: 0,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      }
    ]);

    console.log('Created tasks');

    // Create meetings
    const meetings = await Meeting.create([
      {
        title: 'Team Standup',
        description: 'Daily team standup meeting',
        date: new Date(),
        startTime: '09:00',
        endTime: '09:30',
        duration: 30,
        organizer: users[0]._id,
        attendees: [
          { user: users[1]._id, status: 'accepted' },
          { user: users[2]._id, status: 'pending' }
        ],
        type: 'meeting',
        status: 'scheduled'
      },
      {
        title: 'Client Presentation',
        description: 'Present project progress to client',
        date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        startTime: '14:00',
        endTime: '15:00',
        duration: 60,
        organizer: users[1]._id,
        attendees: [
          { user: users[0]._id, status: 'accepted' },
          { user: users[2]._id, status: 'accepted' }
        ],
        type: 'presentation',
        status: 'scheduled'
      },
      {
        title: 'Code Review',
        description: 'Review pull requests and code quality',
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        startTime: '16:30',
        endTime: '17:15',
        duration: 45,
        organizer: users[2]._id,
        attendees: [
          { user: users[1]._id, status: 'accepted' }
        ],
        type: 'review',
        status: 'scheduled'
      }
    ]);

    console.log('Created meetings');

    // Create reminders
    const reminders = await Reminder.create([
      {
        name: 'Call with client for marketing',
        description: 'Discuss marketing strategy and budget allocation',
        user: users[0]._id,
        dueDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        dueTime: '12:00',
        status: 'Pending',
        priority: 'high',
        category: 'meeting'
      },
      {
        name: 'Complete the task of UI',
        description: 'Finish the user interface design for the dashboard',
        user: users[1]._id,
        dueDate: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
        dueTime: '14:00',
        status: 'Pending',
        priority: 'medium',
        category: 'task'
      },
      {
        name: 'Meetup with Survya',
        description: 'Coffee meeting to discuss project collaboration',
        user: users[2]._id,
        dueDate: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
        dueTime: '12:30',
        status: 'Completed',
        priority: 'low',
        category: 'meeting'
      },
      {
        name: 'Submit project report',
        description: 'Submit the monthly project progress report',
        user: users[1]._id,
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        dueTime: '17:00',
        status: 'Pending',
        priority: 'high',
        category: 'deadline'
      },
      {
        name: 'Team building event',
        description: 'Attend the quarterly team building event',
        user: users[2]._id,
        dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Day after tomorrow
        dueTime: '10:00',
        status: 'Snoozed',
        priority: 'medium',
        category: 'event'
      },
      {
        name: 'Review quarterly reports',
        description: 'Review and approve quarterly performance reports',
        user: users[0]._id, // Admin user
        dueDate: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours from now
        dueTime: '16:00',
        status: 'Pending',
        priority: 'high',
        category: 'work'
      },
      {
        name: 'Budget planning meeting',
        description: 'Attend budget planning meeting for next quarter',
        user: users[0]._id, // Admin user
        dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
        dueTime: '09:00',
        status: 'Pending',
        priority: 'medium',
        category: 'meeting'
      },
      {
        name: 'Server maintenance',
        description: 'Schedule and oversee server maintenance window',
        user: users[0]._id, // Admin user
        dueDate: new Date(Date.now() + 36 * 60 * 60 * 1000), // 36 hours from now
        dueTime: '02:00',
        status: 'Pending',
        priority: 'high',
        category: 'work'
      }
    ]);

    console.log('Created reminders');
    console.log('Seed data created successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  require('dotenv').config();
  seedData();
}

module.exports = seedData;