# Your Dash

A modern dashboard application built with React and Node.js for task management, calendar scheduling, and reminders.

## Features

- **Task Management**: Create, assign, and track tasks with progress monitoring
- **Calendar & Meetings**: Schedule and manage meetings with attendee management
- **Reminders**: Set up reminders with different priorities and categories
- **User Authentication**: Secure login and user management
- **Real-time Updates**: Live updates for tasks, meetings, and reminders
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend

- React 18
- React Router DOM
- Tailwind CSS
- Lucide React (icons)
- Vite (build tool)

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- Express Validator

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation & Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd your-dash
```

### 2. Install dependencies

#### Install root dependencies

```bash
npm install
```

#### Install client dependencies

```bash
cd client
npm install
cd ..
```

#### Install server dependencies

```bash
cd server
npm install
cd ..
```

### 3. Environment Setup

#### Server Environment

Create a `.env` file in the `server` directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/yourdash
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

#### Client Environment (Optional)

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Database Setup

Make sure MongoDB is running on your system, then seed the database with sample data:

```bash
cd server
npm run seed
```

This will create sample users, tasks, meetings, and reminders.

### 5. Running the Application

#### Development Mode

Start the backend server:

```bash
cd server
npm run dev
```

Start the frontend development server (in a new terminal):

```bash
cd client
npm run dev
```

#### Production Mode

Build the client:

```bash
cd client
npm run build
```

Start the server:

```bash
cd server
npm start
```

## Default Login Credentials

After running the seed script, you can login with these credentials:

- **Admin User**:

  - Email: `admin@example.com`
  - Password: `password123`

- **Regular Users**:
  - Email: `john@example.com` | Password: `password123`
  - Email: `jane@example.com` | Password: `password123`
  - Email: `harish@example.com` | Password: `password123`
  - Email: `chandarmukhi@example.com` | Password: `password123`

## ✅ API Integration Complete

The frontend has been fully integrated with the backend API. All data is now fetched from and stored in the MongoDB database:

### What's Changed:

- **Real Data**: Replaced all hardcoded mock data with API calls
- **Authentication**: JWT-based login system with automatic token management
- **CRUD Operations**: Full Create, Read, Update, Delete functionality for all entities
- **Error Handling**: Proper error messages and loading states
- **Data Persistence**: All changes are saved to the database immediately

### Quick Start Script

For easier development, use the provided start script:

```bash
# From the root directory
node start-dev.js
```

This will start both frontend and backend servers automatically.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Tasks

- `GET /api/tasks` - Get tasks with pagination and filters
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get single task
- `PUT /api/tasks/:id` - Update task
- `PATCH /api/tasks/:id/status` - Update task status
- `PATCH /api/tasks/:id/complete` - Mark task as complete
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment to task

### Meetings

- `GET /api/meetings` - Get meetings with filters
- `POST /api/meetings` - Create new meeting
- `GET /api/meetings/:id` - Get single meeting
- `PUT /api/meetings/:id` - Update meeting
- `PATCH /api/meetings/:id/status` - Update meeting status
- `PATCH /api/meetings/:id/respond` - Respond to meeting invitation
- `DELETE /api/meetings/:id` - Delete meeting

### Reminders

- `GET /api/reminders` - Get reminders with pagination and filters
- `POST /api/reminders` - Create new reminder
- `GET /api/reminders/:id` - Get single reminder
- `PUT /api/reminders/:id` - Update reminder
- `PATCH /api/reminders/:id/complete` - Mark reminder as complete
- `PATCH /api/reminders/:id/snooze` - Snooze reminder
- `DELETE /api/reminders/:id` - Delete reminder
- `GET /api/reminders/stats/overview` - Get reminder statistics

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/change-password` - Change password

## Project Structure

```
your-dash/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
├── server/                # Node.js backend
│   ├── src/
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── controllers/   # Route controllers
│   │   ├── utils/         # Utility functions
│   │   └── config/        # Configuration files
│   └── .env              # Environment variables
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
