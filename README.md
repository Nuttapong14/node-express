# User Management System

A complete CRUD (Create, Read, Update, Delete) user management system with both front-end and back-end validation.

## Features

- ✅ **Create User**: Add new users with validation
- ✅ **View Users**: Display all users in a table format
- ✅ **Edit User**: Update existing user information
- ✅ **Delete User**: Remove users with confirmation
- ✅ **Frontend Validation**: Client-side form validation
- ✅ **Backend Validation**: Server-side data validation
- ✅ **Interest Selection**: Multiple checkbox interests
- ✅ **Gender Options**: Including "prefer not to say" option
- ✅ **Toast Notifications**: Beautiful, non-intrusive notifications with Toastify
- ✅ **User Feedback**: Success, error, info, and warning messages with reasons

## Fixed Issues

1. **Interest Field**: Fixed the name mismatch between HTML (`intterest`) and JavaScript (`interest`)
2. **Backend Validation**: Updated to support all gender options including `prefer_not_to_say`
3. **Edit Mode**: Added complete edit functionality with URL parameters
4. **Frontend Validation**: Added comprehensive client-side validation
5. **User Experience**: Replaced browser alerts with beautiful Toastify notifications
6. **Action Feedback**: Added detailed success/error messages with reasons

## Files Structure

```
node-express/
├── server/
│   ├── index.js        # Express server with API endpoints
│   └── .env           # Database configuration
├── index.html         # Form page (Create/Edit users)
├── index.js          # Form JavaScript with CRUD operations
├── user.html         # User list page
├── user.js           # User list JavaScript
├── style.css         # CSS styles
├── setup_database.sql # Database setup script
└── README.md         # This file
```

## Quick Start

### 1. Database Setup

First, set up your PostgreSQL database:

```bash
# Connect to PostgreSQL and create database
psql -U postgres
CREATE DATABASE mydatabase;
CREATE USER myuser WITH PASSWORD 'mypassword';
GRANT ALL PRIVILEGES ON DATABASE mydatabase TO myuser;
\c mydatabase;
GRANT ALL ON SCHEMA public TO myuser;

# Run the setup script
\i setup_database.sql
```

### 2. Server Setup

```bash
# Navigate to server directory
cd server

# Install dependencies (if not already done)
npm install

# Make sure .env file has correct database settings
# DB_USER=myuser
# DB_PASSWORD=mypassword
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=mydatabase

# Start the server
npm start
# or
node index.js
```

### 3. Access the Application

Open your web browser and navigate to:

- **Create User**: `http://localhost:3000` → Open `index.html`
- **View Users**: `http://localhost:3000` → Open `user.html`

## Usage Guide

### Creating a New User

1. Open `index.html`
2. Fill in the form fields:
   - **First Name**: Required, max 50 characters
   - **Last Name**: Required, max 50 characters
   - **Age**: Required, 1-150
   - **Gender**: Required (Male, Female, Other, Not to Say)
   - **Interest**: Optional checkboxes (หนังสือ, วิดีโอเกม, การเมือง)
   - **Description**: Optional, max 500 characters
3. Click "Submit"
4. Choose to view user list or create another user

### Viewing Users

1. Open `user.html` or click "View Users" from the form
2. See all users in a table format
3. Use "Edit" or "Delete" buttons for each user

### Editing a User

1. Click "Edit" button next to any user in the user list
2. You'll be redirected to `index.html?mode=edit&id=123`
3. The form will pre-populate with existing user data
4. Make your changes and click "Update User"

### Deleting a User

1. Click "Delete" button next to any user
2. Confirm the deletion in the popup
3. User will be removed from the database

## API Endpoints

The server provides these REST API endpoints:

- `GET /users` - Get all users
- `GET /users/:id` - Get a single user
- `POST /users` - Create a new user
- `PUT /users/:id` - Update a user
- `DELETE /users/:id` - Delete a user

## Validation

### Frontend Validation

- Required field checks
- Data type validation
- Length limits
- Age range validation (1-150)
- Gender option validation

### Backend Validation

- Input sanitization
- Type checking
- Database constraints
- Error handling

## Database Schema

```sql
CREATE TABLE tutorials (
    id SERIAL PRIMARY KEY,
    firstname VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    age INTEGER NOT NULL CHECK (age > 0 AND age <= 150),
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    interest TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## Troubleshooting

### Interest Field Not Saving

**Fixed!** The issue was a name mismatch:
- HTML had `name="intterest"` (double 't')  
- JavaScript was looking for `name="interest"` (single 't')

Now both use `name="interest"` consistently.

### Toast Notifications

**Added!** Replaced browser alerts with Toastify notifications:
- **Success Messages**: Green gradient with celebration emoji
- **Error Messages**: Red gradient with detailed error reasons
- **Info Messages**: Blue gradient for general information
- **Warning Messages**: Pink gradient for warnings
- **Auto-dismiss**: Messages automatically disappear after 3-5 seconds
- **Non-blocking**: Users can continue working while messages are shown

### Server Connection Issues

1. Make sure PostgreSQL is running
2. Check database credentials in `server/.env`
3. Verify the database and table exist
4. Check server logs for specific error messages

### Frontend Issues

1. Make sure the server is running on port 3000
2. Check browser console for JavaScript errors
3. Verify all files are in the correct locations

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript, Axios, Toastify.js
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Additional**: Body-parser, CORS, dotenv
- **Notifications**: Toastify.js for beautiful toast messages

## Future Enhancements

- [ ] User search and filtering
- [ ] Pagination for large user lists
- [ ] User profile pictures
- [ ] Export user data to CSV/PDF
- [ ] User authentication and authorization
- [ ] Better error handling and user feedback
