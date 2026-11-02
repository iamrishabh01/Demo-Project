# Demo Project – Full-Stack User Management System

A full-stack web application built to manage users and departments through a modern, responsive interface and a RESTful backend API.

The project follows a modular architecture with separate frontend and backend layers, database integration, authentication, and file-upload functionality.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Production Build](#production-build)
- [Security](#security)
- [Development Guidelines](#development-guidelines)
- [Future Improvements](#future-improvements)

---

## Overview

Demo Project is a full-stack user management application designed to demonstrate practical software engineering concepts, including:

- Frontend and backend separation.
- RESTful API development.
- Relational database integration.
- Authentication and protected routes.
- File uploads and file management.
- Modular and feature-based architecture.
- Input validation and error handling.
- Production build workflows.

The application provides an interface for managing user records and department information.

## Features

### User Management

- Create, view, update, and delete users.
- Display user information in an organized table.
- Manage personal information and contact details.
- Upload and display profile pictures.
- Upload and manage supporting documents.
- Associate users with departments.
- Manage user status and profile attributes.

### Department Management

- Manage department records.
- Associate users with departments.
- Display department information alongside user records.

### Authentication and Authorization

- Authentication functionality.
- Protected application routes.
- Backend authentication middleware.
- Controlled access to protected resources.

### File Management

- Profile picture uploads.
- Document uploads.
- File type and size validation.
- Static file serving through the backend.

### Frontend Experience

- Responsive user interface.
- Reusable React components.
- Modular feature-based structure.
- Form validation and API integration.
- Loading and error states.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Material UI (MUI), SCSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MySQL |
| API Communication | REST APIs |
| Authentication | Token-based authentication (as configured) |
| Development Tools | VS Code, Git, GitHub |
| Package Manager | npm |

---

## Project Architecture

The project follows a modular full-stack architecture.

```text
Demo-Project/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx
│   │   │   ├── AppRoutes.tsx
│   │   │   └── providers/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   └── departments/
│   │   │
│   │   ├── components/
│   │   │   └── layout/
│   │   │
│   │   ├── routes/
│   │   └── main.tsx
│   │
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── uploads/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

*Note: This illustrates the intended modular organization. Individual files and folders may vary as development continues.*

### Architecture Responsibilities

**Frontend**
- Handles the user interface and user interactions.
- Manages application routing.
- Communicates with backend APIs.
- Handles form state and client-side validation.

**Backend**
- Exposes RESTful APIs.
- Handles business logic.
- Validates incoming requests.
- Manages authentication and authorization.
- Processes file uploads.

**Database**
- Stores user and department information.
- Maintains relationships between records.
- Supports CRUD operations.

---

## Prerequisites

Make sure the following tools are installed:

- Node.js (LTS recommended)
- npm
- MySQL Server
- Git
- Visual Studio Code (recommended)

Verify your installations:

```bash
node -v
npm -v
git --version
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/iamrishabh01/Demo-Project.git
```

Navigate into the project:

```bash
cd Demo-Project
```

### 2. Select the Development Branch

```bash
git switch feature/full-code-review
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

---

## Environment Configuration

Configure environment variables separately for the frontend and backend.

### Frontend Configuration

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5000
```

The frontend uses this variable to communicate with the backend API.

### Backend Configuration

Create a `.env` file inside the `backend` directory.

Example configuration:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=demo_project

JWT_SECRET=your_secure_secret
```

**Important:** The backend variable names above are illustrative. Match them to the actual names used by your backend configuration before running the application.

Never commit `.env` files, database passwords, JWT secrets, or other sensitive credentials to GitHub.

---

## Database Setup

### 1. Start MySQL

Make sure your MySQL server is running.

### 2. Create the Database

```sql
CREATE DATABASE demo_project;
```

### 3. Create Required Tables

The database should contain the tables required by the application, including:

- `users`
- `departments`
- `user_files` (if file metadata is stored separately)

The table definitions and relationships must match the backend repository and SQL queries.

Configure the database connection using the backend environment variables.

---

## Running the Application

Start the backend and frontend in separate terminals.

### Start Backend

```bash
cd backend
npm run dev
```

The backend is configured to use:

```text
http://localhost:5000
```

### Start Frontend

```bash
cd frontend
npm run dev
```

Open the local URL displayed by Vite in your terminal, usually:

```text
http://localhost:5173
```

---

## Production Build

### Frontend Build

```bash
cd frontend
npm run build
```

### Backend Build

```bash
cd backend
npm run build
```

Run the production backend using the start script configured in `backend/package.json`.

> Build and start commands depend on the scripts defined in each package.json file.

---

## Security

The project incorporates security-related practices such as:

- Environment-based configuration.
- Authentication middleware.
- Protected routes.
- Input validation and sanitization.
- File type and file size restrictions.
- Parameterized database queries.
- Separation of application layers.
- Exclusion of environment files and generated files from version control.

Security should be reviewed and tested before deploying the application to production.

---

## Development Guidelines

To maintain code quality:

1. Keep frontend components reusable and focused.
2. Separate API communication from UI components.
3. Keep business logic inside appropriate backend services.
4. Use repositories for database operations.
5. Validate incoming data on the backend.
6. Handle API errors consistently.
7. Avoid committing generated build files and environment secrets.
8. Test changes before pushing them to GitHub.

### Git Workflow

Create a separate feature branch:

```bash
git switch -c feature/your-feature-name
```

Stage and commit changes:

```bash
git add .
git commit -m "feat: describe your changes"
```

Push your branch:

```bash
git push -u origin feature/your-feature-name
```

Use pull requests for code review before merging changes into the main branch.

---

## Future Improvements

Potential enhancements include:

- Role-based access control (RBAC).
- Advanced search, sorting, and pagination.
- Centralized logging and monitoring.
- Automated unit and integration tests.
- API documentation using Swagger/OpenAPI.
- Docker-based development and deployment.
- CI/CD pipelines.
- Improved performance and database optimization.
- Automated security and dependency scanning.

---

## Author

**Rishabh Pal**

GitHub: [@iamrishabh01](https://github.com/iamrishabh01)

Project Repository: [Demo Project](https://github.com/iamrishabh01/Demo-Project)

---

*Built as a full-stack application to demonstrate modern frontend development, backend engineering, database integration, and software architecture practices.*
