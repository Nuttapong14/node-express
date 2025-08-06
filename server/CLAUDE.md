# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This is a basic Node.js Express server project. Common development commands:

- `node index.js` - Start the server (runs on port 3000)
- `npm test` - Currently shows "no test specified" error
- `npm install` - Install dependencies

For development with auto-restart, use nodemon (available as dev dependency):
- `npx nodemon index.js` - Start server with auto-restart on file changes

## Architecture Overview

This is a REST API server built with Express.js that provides CRUD operations for user management with PostgreSQL database integration.

### Core Structure
- **Single-file architecture**: All server logic is in `index.js`
- **Database**: PostgreSQL with connection pooling using `pg` library
- **Table name**: `tutorials` (despite being a user management API)
- **Port**: Fixed to 3000

### API Endpoints
- `GET /users` - List all users with computed fullname field
- `POST /users` - Create new user with validation
- `GET /users/:id` - Get single user by ID
- `PUT /users/:id` - Update user (partial updates supported)
- `DELETE /users/:id` - Delete user by ID

### User Schema
Users have the following fields in the `tutorials` table:
- `id` (auto-generated)
- `firstname` (required string)
- `lastname` (required string) 
- `age` (required positive number)
- `gender` (required: "male", "female", "other")
- `interest` (optional string)
- `description` (optional string)
- `fullname` (computed: firstname + lastname)

### Database Configuration
Environment variables required (see `.env.local.exaple` for template):
- `DB_USER` - PostgreSQL username
- `DB_PASSWORD` - PostgreSQL password  
- `DB_HOST` - Database host
- `DB_PORT` - Database port (typically 5432)
- `DB_NAME` - Database name

### Dependencies
- **express**: Web framework
- **cors**: Cross-origin requests
- **body-parser**: Request parsing
- **dotenv**: Environment variables
- **pg**: PostgreSQL client with connection pooling
- **nodemon**: Development auto-restart (dev dependency)

### Key Implementation Details
- Uses parameterized queries to prevent SQL injection
- Comprehensive input validation with specific error messages
- Proper HTTP status codes (200, 201, 400, 404, 500)
- Database connection testing on startup
- Dynamic UPDATE queries for partial user updates
- Proper string trimming and case normalization

### Development Notes
- No test framework currently configured
- Single file contains all route handlers and database logic
- Uses traditional callback-style database connection testing but async/await for queries
- Contains some Thai language comments