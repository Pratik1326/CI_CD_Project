# 🚀 CI/CD Platform - Complete Documentation

> **A Production-Ready CI/CD Platform for Educational Institutions**
> 
> Automated deployment pipeline with Docker, comprehensive achievement system, teacher evaluation module, real-time monitoring, ML notebook preview, and advanced feedback system.

---

## 📑 Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Architecture](#architecture)
5. [Quick Start Guide](#quick-start-guide)
6. [Installation](#installation)
7. [Configuration](#configuration)
8. [User Roles & Capabilities](#user-roles--capabilities)
9. [Project Types](#project-types)
10. [Pipeline System](#pipeline-system)
11. [Achievement System](#achievement-system)
12. [Evaluation System](#evaluation-system)
13. [Feedback System](#feedback-system)
14. [Frontend Components](#frontend-components)
15. [Backend API](#backend-api)
16. [Database Models](#database-models)
17. [Security](#security)
18. [File Structure](#file-structure)
19. [Troubleshooting](#troubleshooting)
20. [API Reference](#api-reference)
21. [AWS Deployment](#aws-deployment)
22. [Testing Guide](#testing-guide)

---

## 🎯 Overview

A comprehensive CI/CD platform designed for educational institutions to automate student project deployment, evaluation, and monitoring. The platform provides automated Docker-based deployments, real-time status tracking, gamified achievement system (50+ badges), comprehensive teacher evaluation tools, ML notebook preview capabilities, and structured feedback system.

## ✨ Features

### 🔧 Core Infrastructure
- **Automated CI/CD Pipeline**: Automatically build, test, and deploy projects from GitHub
- **Explicit Pipeline Stages**: Queued → Cloning → Building → Deploying → Success/Failed
- **Global Pipeline Queue**: One-at-a-time execution prevents VM crashes and resource conflicts
- **Log Rotation System**: Keeps last 3 pipeline runs per project (prevents MongoDB 16MB limit)
- **Docker Resource Limits**: 512MB RAM and 0.5 CPU per container to prevent resource exhaustion
- **Auto Cleanup**: Stops and removes old containers before new deployments
- **Port Conflict Resolution**: Automatic port assignment and conflict detection

### 👥 Multi-Role System
- **Students**: Upload projects, track deployments, view achievements, re-run failed builds
- **Teachers/Staff**: View all student projects, re-run any deployment, provide feedback, access analytics
- **Admins**: Full system access, user management, system-wide analytics

### 🏆 Achievement & Gamification
- **50+ Achievements**: Comprehensive badge system across 8 categories
- **Auto-Award System**: Achievements automatically granted on successful deployments
- **Leaderboard**: Rankings by total points with badges earned display
- **Achievement Categories**: Milestone, Expertise, Versatility, Persistence, Speed, Streak, Quality, Special
- **Real-time Progress**: Live achievement tracking and instant notifications

### 📊 Analytics & Monitoring
- **Teacher Analytics Dashboard**: View student progress, deployment success rates, project statistics
- **Real-time Status Tracking**: Monitor pipeline stages with polling (queued, cloning, building, deploying)
- **Student Performance Metrics**: Track deployments, success rates, achievements per student
- **Project Insights**: Deployment duration, retry counts, last run timestamps

### 📁 Project Type Support
- **6 Project Types**: Web, API, Full-stack, Static, Script, ML-Notebook
- **Auto-Detection**: Smart project type detection from repository structure
- **Type-Specific Handling**: Custom Dockerfiles and deployment strategies per type
- **ML Notebook Special Case**: Detected automatically, skips Docker, review-only mode

### 📓 ML Notebook Preview
- **Read-only Rendering**: Jupyter notebook display without code execution
- **Auto-Detection**: Scans up to 3 directories deep for .ipynb files
- **nbconvert Integration**: HTML generation with proper formatting
- **Security**: HTML sanitization, CSP headers, sandboxed iframe display
- **Professional UI**: GitHub/Kaggle-style notebook viewing

### 💬 Teacher Feedback System
- **Structured Feedback**: Verdict (excellent/good/needs_improvement/not_working)
- **Category Tags**: 7 categories (code, docker, database, auth, ui, performance, logic)
- **Comment System**: Up to 500 characters with real-time counter
- **Privacy**: Students see feedback but not teacher identity
- **Permission-Based**: Only staff/admin can add/edit/delete feedback
- **Embedded in Projects**: Feedback stored directly in project model

### 🎓 Evaluation System (Teacher-Driven Assessments)

### Overview

A complete, production-ready evaluation system that allows teachers to create unlimited evaluations (reviews, assessments, demos), grade student submissions, and export detailed reports. Fully integrated with the existing project management system.

### Features

#### **For Teachers** 👨‍🏫

**1. Create Unlimited Evaluations**
- Name your evaluation (e.g., "Review-1", "Final Demo", "Internal Assessment")
- Set maximum marks (any positive number)
- Add optional description (assignment details, rubric, deadlines)
- Manage status: Open (accepting submissions) | Closed (no new submissions) | Graded (all marked)

**2. Grade Student Submissions**
- View all students who submitted for an evaluation
- See submitted project details
- Assign marks (0 to maximum marks)
- Add optional remarks (feedback, suggestions)
- Update grades at any time

**3. Download CSV Reports**
- One-click export to Excel-compatible CSV
- Includes: Student ID, Name, Email, Project Name, Marks, Remarks, Timestamps
- UTF-8 encoded with BOM for proper Excel display
- Perfect for record-keeping and grade books

**4. Evaluation Management**
- Edit existing evaluations (change name, marks, status)
- Delete evaluations (cascade deletes all submissions)
- View submission count per evaluation
- Filter and sort evaluations by status

#### **For Students** 👨‍🎓

**1. View Active Evaluations**
- See all evaluations with clear status indicators
- View maximum marks and descriptions
- Track your submission status

**2. Submit Projects to Evaluations**
- Submit one project per evaluation (unique constraint)
- Choose from your existing deployed projects
- Cannot resubmit once submitted (ensures fairness)
- See confirmation after successful submission

**3. View Marks & Feedback**
- See assigned marks when teacher grades your submission
- Read teacher remarks (detailed feedback)
- View grading timestamp
- Track status: Submitted (pending) | Graded (marks available)

### UI Components

#### **Teacher Dashboard Integration**
- Quick action card: "Manage Evaluations"
- Shows total evaluations count
- Direct link to Evaluation Management page

**EvaluationManagement.jsx**:
- Grid layout of all evaluations (gradient cards)
- Color-coded status badges (🟢 Open, 🔴 Closed, 🔵 Graded)
- Hover effects and animations
- Actions: Edit, Delete (with confirmation), Grade, CSV Export
- Create New Evaluation button (opens modal)

**EvaluationGrading.jsx**:
- List of all submissions for selected evaluation
- Student info: Name, Email
- Project name with link
- Mark input field (0 to max marks validation)
- Remarks textarea (optional)
- Save button per submission (individual grading)
- Back navigation to evaluation list

#### **Student Dashboard Integration**
- Quick action card: "View Evaluations"
- Shows evaluations count
- Direct link to Evaluations page

**Evaluations.jsx**:
- List of all evaluations with status indicators
- For Open evaluations: Submit button
- For submitted: "✅ Submitted" badge
- For graded: Display marks and remarks
- Modal for project selection when submitting

### API Endpoints

#### **Teacher Routes** (Staff/Admin only)
```javascript
// Create new evaluation
POST /api/evaluations
Body: { name, maxMarks, description, status }
Returns: Created evaluation object

// Update evaluation
PUT /api/evaluations/:id
Body: { name, maxMarks, description, status }
Returns: Updated evaluation object

// Delete evaluation (with cascade)
DELETE /api/evaluations/:id
Returns: Success message
Note: Deletes all submissions for this evaluation

// View all submissions for evaluation
GET /api/evaluations/:id/submissions
Returns: Array of submissions with populated student and project data

// Assign marks to submission
POST /api/evaluations/submissions/:submissionId/marks
Body: { marks, remarks }
Returns: Updated submission object

// Download CSV report
GET /api/evaluations/:id/report
Returns: CSV file (UTF-8 with BOM)
Headers: Content-Disposition: attachment; filename="evaluation-report.csv"
```

#### **Student Routes**
```javascript
// Submit project to evaluation
POST /api/evaluations/submit
Body: { evaluationId, projectId }
Returns: Created submission object
Note: Unique constraint prevents duplicate submissions

// View my submissions
GET /api/evaluations/my-submissions
Returns: Array of submissions with evaluation and marks data
```

#### **Common Routes** (Authenticated)
```javascript
// List all evaluations
GET /api/evaluations
Query: ?status=Open&sort=-createdAt
Returns: Array of evaluation objects

// Get single evaluation details
GET /api/evaluations/:id
Returns: Single evaluation object with submission count
```

### Database Schema

#### **Evaluation Model**
```javascript
{
  name: String,              // Required, e.g., "Review-1"
  maxMarks: Number,          // Required, min: 0, max: 1000
  description: String,       // Optional, assignment details
  status: String,            // Enum: ['Open', 'Closed', 'Graded']
  teacher: ObjectId,         // Ref: User (creator)
  createdAt: Date,           // Auto-generated
  updatedAt: Date            // Auto-updated on save
}

// Indexes
Index: { teacher: 1, createdAt: -1 }  // Teacher's evaluations sorted by date
Index: { status: 1 }                   // Filter by status
```

#### **EvaluationSubmission Model**
```javascript
{
  evaluation: ObjectId,      // Ref: Evaluation (required)
  student: ObjectId,         // Ref: User (required)
  project: ObjectId,         // Ref: Project (required)
  marks: Number,             // Nullable, min: 0, set by teacher
  remarks: String,           // Optional, teacher feedback
  submittedAt: Date,         // Auto-generated on creation
  gradedAt: Date             // Set when teacher assigns marks
}

// Indexes
UniqueIndex: { evaluation: 1, student: 1 }  // One submission per student per evaluation
Index: { student: 1 }                        // Student's submissions
Index: { evaluation: 1 }                     // Evaluation's submissions
```

### Workflow Examples

#### **Teacher Creates Evaluation**:
1. Navigate to Teacher Dashboard → Click "Manage Evaluations"
2. Click "+ Create New Evaluation" button
3. Fill form:
   - Name: "Review-1"
   - Max Marks: 100
   - Description: "Submit your web application project"
   - Status: Open
4. Click "Create Evaluation"
5. Evaluation card appears in list
6. Students can now see it and submit

#### **Student Submits Project**:
1. Navigate to Student Dashboard → Click "Evaluations"
2. See "Review-1" with status 🟢 Open
3. Click "Submit Project" button
4. Modal opens with dropdown of deployed projects
5. Select "My Web App" from list
6. Click "Submit"
7. Confirmation toast appears
8. Status changes to "✅ Submitted"

#### **Teacher Grades Submission**:
1. Navigate to Evaluations → Click "Grade" on "Review-1" card
2. See list of all student submissions
3. Find "John Doe" who submitted "My Web App"
4. Enter marks: 85
5. Enter remarks: "Great work! Clean code and good UI design. Consider adding error handling."
6. Click "Assign Grade"
7. Success toast appears
8. John can now see his marks and remarks

#### **Teacher Downloads Report**:
1. Navigate to Evaluations
2. Click "CSV" button on "Review-1" card
3. CSV file downloads immediately
4. Open in Excel to see formatted table:
   - Columns: Student ID, Name, Email, Project, Marks, Max Marks, Remarks, Timestamps
   - UTF-8 encoding ensures special characters display correctly

### CSV Export Format

```csv
Student ID,Student Name,Student Email,Project Name,Evaluation Name,Marks,Maximum Marks,Remarks,Submission Timestamp,Evaluation Timestamp
67890abc123,John Doe,john@example.com,My Web App,Review-1,85,100,"Great work! Clean code and good UI design.",2025-12-15T10:30:00Z,2025-12-16T14:20:00Z
67890abc456,Jane Smith,jane@example.com,API Server,Review-1,92,100,"Excellent implementation. All endpoints working perfectly.",2025-12-15T11:00:00Z,2025-12-16T14:25:00Z
```

**Features**:
- UTF-8 BOM for Excel compatibility
- Quoted strings to handle commas in remarks
- ISO 8601 timestamps
- Headers in first row
- Ready for import into grade management systems

### Security & Permissions

**Role-Based Access**:
- **Students**: Can view all evaluations, submit to open ones, view own submissions and marks
- **Staff**: Can create/edit/delete evaluations, view all submissions, grade any submission
- **Admin**: All staff capabilities + delete any user's submissions

**Validation**:
- Marks must be between 0 and maxMarks
- Cannot submit if evaluation is Closed or Graded
- Unique constraint: One submission per student per evaluation
- Teacher cannot grade own submission (if they were to submit)

**Cascade Deletion**:
- Deleting evaluation → Deletes all submissions for that evaluation
- Deleting student user → Deletes all their submissions
- Deleting project → Submission still exists (project name preserved)

### Integration with Existing Features

✅ **Projects**: Students select from deployed projects to submit  
✅ **Authentication**: JWT-based auth for all evaluation endpoints  
✅ **Roles**: Uses existing roleAuth middleware (authorize('staff', 'admin'))  
✅ **Notifications**: Toast messages for success/error feedback  
✅ **UI Consistency**: Matches existing component styling (gradients, badges, icons)  
✅ **Database**: Uses existing MongoDB connection and Mongoose models  
✅ **API Pattern**: Follows existing RESTful API conventions  

### Tips & Best Practices

**For Teachers**:
- Create evaluations well before deadline (give students time to deploy)
- Set clear descriptions with rubrics and expectations
- Close evaluations after deadline to prevent late submissions
- Grade promptly and provide detailed remarks
- Download CSV for record-keeping after grading all
- Use status wisely: Open → Closed (after deadline) → Graded (after marking all)

**For Students**:
- Deploy and test your project before submitting to evaluation
- Submit to correct evaluation (check name and description)
- Cannot resubmit, so ensure project is your best work
- Check back for marks after teacher grades
- Read remarks carefully for improvement areas

**For Admins**:
- Monitor evaluation creation and submission patterns
- Can delete problematic evaluations if needed
- Review CSV exports to ensure data integrity
- Consider setting guidelines for evaluation names (consistent format)

## 🔐 Security & Access Control

### Authentication System
- **JWT Tokens**: 7-day expiry, secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds (10)
- **Token Verification**: Middleware validates token on protected routes
- **Token Storage**: LocalStorage in frontend (secure over HTTPS)

### Authorization (Role-Based Access Control)
- **Middleware Chain**: `protect` → `authorize(roles...)`
- **Role Hierarchy**: Admin > Staff/Teacher > Student
- **Route Protection**: 
  - Public: `/login`, `/register`, `/`
  - Protected: All other routes require authentication
  - Role-Specific: Admin routes, teacher routes, student routes

### Security Middleware Stack
```javascript
// 1. Helmet - HTTP security headers
app.use(helmet())

// 2. CORS - Cross-Origin Resource Sharing
app.use(cors({ origin: allowedOrigins, credentials: true }))

// 3. Mongo Sanitize - Prevent NoSQL injection
app.use(mongoSanitize())

// 4. XSS Clean - Prevent cross-site scripting
app.use(xss())

// 5. Rate Limiting
General API: 100 requests / 15 minutes
Auth endpoints: 50 requests / 15 minutes (commented out in dev)

// 6. Body Parser Limits
JSON: 10MB limit
URL-encoded: 10MB limit
```

### ML Notebook Security
- **No Code Execution**: Notebooks displayed as static HTML only
- **HTML Sanitization**: Removes `<script>` tags and inline JavaScript
- **CSP Headers**: `script-src 'none'; object-src 'none'`
- **Sandboxed Iframe**: `sandbox="allow-same-origin"` (no scripts)
- **Read-Only**: No editing, no kernel, no execution capabilities

### Docker Security
- **Resource Limits**: Prevents resource exhaustion attacks
- **Network Isolation**: Each container on isolated network
- **No Privileged Mode**: Containers run with restricted permissions
- **Label-Based Cleanup**: Only removes containers with `cicd=true` label
- **GitHub URL Validation**: Regex validation prevents shell injection

### Input Validation
- **Mongoose Schemas**: Built-in validation (required, min, max, enum)
- **Express Validator**: Request body validation
- **URL Validation**: GitHub URLs validated against strict regex
- **File Type Validation**: Only .ipynb files accepted for ML notebooks

### Data Protection
- **Password Never Returned**: Excluded from user queries (`select: false`)
- **Sensitive Data**: Environment variables for secrets
- **Error Messages**: No sensitive info leaked in errors
- **Cascade Deletion**: Related data properly cleaned up

### Attack Prevention
✅ **NoSQL Injection**: Sanitization middleware  
✅ **XSS**: Input sanitization, CSP headers  
✅ **CSRF**: Token-based auth (stateless)  
✅ **DDoS**: Rate limiting per IP  
✅ **Shell Injection**: Input validation, no direct shell commands with user input  
✅ **Path Traversal**: Absolute paths, no user-controlled paths  
✅ **Privilege Escalation**: Role checks on every protected route  

## 🧪 Testing Guide

### Prerequisites for Testing

1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   # Create .env file with all required variables
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   # Create .env with VITE_API_URL
   ```

3. **Services Running**:
   - MongoDB: `net start MongoDB` (Windows) or `brew services start mongodb-community` (Mac)
   - Docker Desktop: Ensure it's running
   - Backend: `npm start` (port 5000)
   - Frontend: `npm run dev` (port 5173)

4. **For ML Notebooks**:
   ```bash
   pip install nbconvert
   jupyter nbconvert --version  # Verify installation
   ```

### Test Scenario 1: User Registration & Login

**Step 1: Register New Student**
1. Navigate to http://localhost:5173
2. Click "Create New Account"
3. Fill form:
   - Name: "Test Student"
   - Email: "student@test.com"
   - Password: "test123"
   - Role: Student (default)
4. Click "Register"
5. **Expected**: Redirect to dashboard, success toast, JWT token stored

**Step 2: Logout and Login**
1. Click user menu → Logout
2. **Expected**: Redirect to login page, token cleared
3. Enter email: "student@test.com", password: "test123"
4. Click "Login"
5. **Expected**: Redirect to dashboard, user info displayed

**Step 3: Create Teacher Account**
1. Logout
2. Register with:
   - Name: "Test Teacher"
   - Email: "teacher@test.com"
   - Password: "test123"
   - **Role: Staff** (select from dropdown)
3. **Expected**: Logged in as teacher, different dashboard with "All Students' Projects"

### Test Scenario 2: Project Upload & Deployment

**Step 1: Upload Web Project**
1. Login as student
2. Click "Upload" in navbar
3. Fill form:
   - Name: "Test React App"
   - Description: "Testing CI/CD pipeline"
   - Repository URL: `https://github.com/facebook/react` (or any valid React repo)
   - Type: Web Application
4. Click "Upload Project"
5. **Expected**: Redirect to project list, new project appears with status "queued"

**Step 2: Monitor Pipeline Execution**
1. Click on "Test React App" project
2. Watch logs update in real-time
3. **Expected stages**:
   ```
   📋 queued → Project added to pipeline queue
   📥 cloning → Git clone in progress...
   🔨 building → Docker build running...
   🚀 deploying → Starting container...
   ✅ success → Deployment successful!
   ```
4. **Expected duration**: 1-5 minutes depending on project size

**Step 3: Access Deployed Project**
1. Once status is "success", click "View Live" button
2. **Expected**: Opens project in new tab, app is accessible
3. **URL format**: `http://localhost:<port>`

**Step 4: View Logs**
1. Click "View Logs" button
2. **Expected**: Detailed logs with timestamps
3. Check for:
   - Git clone messages
   - npm install output
   - Docker build steps
   - Container start confirmation

### Test Scenario 3: ML Notebook Upload & Preview

**Step 1: Create Test Notebook**
Create a GitHub repository with `test.ipynb`:
```json
{
 "cells": [
  {
   "cell_type": "markdown",
   "source": ["# Test Notebook\nThis is a test."]
  },
  {
   "cell_type": "code",
   "execution_count": 1,
   "outputs": [{"name": "stdout", "text": ["Hello World!\n"]}],
   "source": ["print('Hello World!')"]
  }
 ],
 "metadata": {"kernelspec": {"name": "python3"}},
 "nbformat": 4,
 "nbformat_minor": 4
}
```

**Step 2: Upload Notebook**
1. Login as student
2. Upload Project:
   - Name: "Test ML Notebook"
   - Repository: Your notebook repo URL
   - **Type: ML Notebook** (important!)
3. **Expected**: Project created, pipeline starts

**Step 3: Monitor Notebook Processing**
1. View logs in real-time
2. **Expected logs**:
   ```
   📥 cloning → Cloning repository...
   🔍 Searching for .ipynb files...
   ✅ Found notebook: test.ipynb
   📓 Generating preview...
   ✅ review-only → Notebook ready for review
   ```
3. **Note**: Status is "review-only", NOT "success"

**Step 4: View Notebook Preview**
1. Click "View Notebook Preview" button (purple)
2. **Expected**:
   - Modal opens with iframe
   - Notebook renders as HTML
   - Markdown cells formatted properly
   - Code cells with syntax highlighting
   - Output cells display correctly
3. **Security check**: Open DevTools, verify no JavaScript errors, iframe is sandboxed

**Step 5: Teacher Review (Switch to Teacher Account)**
1. Logout, login as teacher
2. Navigate to "All Students' Projects"
3. Find "Test ML Notebook" project
4. Click to view logs
5. Click "View Notebook Preview"
6. Review content
7. Provide feedback (see Feedback System test below)

### Test Scenario 4: Achievement System

**Step 1: First Deployment Achievement**
1. Login as student
2. Upload and successfully deploy first project
3. **Expected**: Toast notification "🎉 Achievement Unlocked: First Steps!"
4. Navigate to "Achievements" page
5. **Expected**: "First Steps" badge displayed with 50 points

**Step 2: Multiple Deployments**
1. Upload 2 more projects (use different GitHub repos)
2. Wait for successful deployments
3. **Expected achievements**:
   - After 1st success: "First Success" (100 points)
   - After 3rd success: "Rising Star" (150 points)
4. Check leaderboard → See your rank and total points

**Step 3: Expertise Badge**
1. Upload a Web project → success
2. Upload another Web project → success
3. **Expected**: "Web Expert" badge (if 5 web projects)
4. View achievements → Check "Expertise" category

**Step 4: Persistence Badge**
1. Upload a project that will fail (e.g., invalid repo)
2. Fix the repository, re-run pipeline
3. Once successful after failure:
4. **Expected**: "Debugger" badge (100 points)

### Test Scenario 5: Teacher Feedback System

**Step 1: Student Deploys Project**
1. Login as student
2. Upload and deploy project successfully
3. Logout

**Step 2: Teacher Adds Feedback**
1. Login as teacher
2. Navigate to "All Students' Projects"
3. Find student's successful project
4. Click to view logs
5. Scroll down to "📝 Provide Feedback" section
6. Fill form:
   - Verdict: "Good"
   - Categories: Check "code" and "ui"
   - Comment: "Great work! Consider adding error handling for edge cases."
7. Click "Submit Feedback"
8. **Expected**: Success toast, feedback saved

**Step 3: Student Views Feedback**
1. Logout, login as student
2. Navigate to "My Projects"
3. Click on the project that has feedback
4. See "💬 Teacher Feedback" section with button
5. Click "View Feedback"
6. **Expected**: Feedback expands showing:
   - Verdict badge (blue "Good")
   - Category chips ("code", "ui")
   - Comment text
   - Review date
7. **Privacy check**: Teacher name should NOT be visible

### Test Scenario 6: Evaluation System

**Step 1: Teacher Creates Evaluation**
1. Login as teacher
2. Click "Manage Evaluations" on dashboard
3. Click "+ Create New Evaluation"
4. Fill form:
   - Name: "Review-1"
   - Max Marks: 100
   - Description: "Submit your best web project"
   - Status: Open
5. Click "Create Evaluation"
6. **Expected**: Evaluation card appears in list

**Step 2: Student Submits to Evaluation**
1. Logout, login as student
2. Click "View Evaluations" on dashboard
3. See "Review-1" with 🟢 Open status
4. Click "Submit Project"
5. Select a deployed project from dropdown
6. Click "Submit"
7. **Expected**: Success toast, status changes to "✅ Submitted"

**Step 3: Teacher Grades Submission**
1. Logout, login as teacher
2. Navigate to Evaluations
3. Click "Grade" on "Review-1" card
4. See list with student submission
5. Enter marks: 85
6. Enter remarks: "Excellent work! Clean code and responsive design."
7. Click "Assign Grade"
8. **Expected**: Success toast, marks saved

**Step 4: Student Views Marks**
1. Logout, login as student
2. Navigate to Evaluations
3. See "Review-1" now shows:
   - Status: "Graded"
   - Your marks: 85/100
   - Remarks: "Excellent work!..."
4. **Expected**: All information displays correctly

**Step 5: Teacher Downloads CSV**
1. Logout, login as teacher
2. Navigate to Evaluations
3. Click "CSV" button on "Review-1" card
4. **Expected**: CSV file downloads
5. Open in Excel:
   - Headers present
   - Student data formatted correctly
   - UTF-8 characters display properly

### Test Scenario 7: Admin Functions

**Step 1: Create Admin User**
1. Register new user with role "Admin" (modify via database if needed):
   ```javascript
   // In MongoDB shell or Compass
   db.users.updateOne(
     { email: "admin@test.com" },
     { $set: { role: "admin" } }
   )
   ```

**Step 2: User Management**
1. Login as admin
2. Navigate to "User Management" (admin-only link in navbar)
3. **Expected**: Table of all users with roles
4. Click "Edit" on a user
5. Change role (e.g., Student → Staff)
6. Click "Save"
7. **Expected**: User role updated, can verify by logging in as that user

**Step 3: Delete User**
1. On User Management page
2. Click "Delete" on a test user
3. Confirm deletion
4. **Expected**: User deleted, all their projects cascade deleted

**Step 4: View All Analytics**
1. Navigate to Analytics (admin has full access)
2. **Expected**: Charts and metrics for all students
3. See deployment success rates, project types, top performers

### Test Scenario 8: Pipeline Queue System

**Step 1: Upload Multiple Projects Simultaneously**
1. Login as student
2. Open project upload in 3 browser tabs
3. Submit 3 projects at nearly the same time
4. **Expected**: 
   - First project: Immediately starts (cloning/building)
   - Second project: Status "queued" (position: 1)
   - Third project: Status "queued" (position: 2)

**Step 2: Monitor Queue Processing**
1. Watch each project's status
2. **Expected sequence**:
   - Project 1 completes → Project 2 auto-starts
   - Project 2 completes → Project 3 auto-starts
3. **Note**: Only ONE pipeline runs at a time (prevents crashes)

**Step 3: Re-run During Queue**
1. While a project is in queue
2. Try to re-run it
3. **Expected**: Can't re-run while queued (button disabled or error)

### Test Scenario 9: Error Handling

**Step 1: Invalid GitHub URL**
1. Try to upload project with URL: "http://not-github.com/repo"
2. **Expected**: Validation error, project not created

**Step 2: Non-Existent Repository**
1. Upload project with URL: "https://github.com/fake-user/fake-repo-12345"
2. **Expected**: Pipeline fails at cloning stage with error message

**Step 3: Missing Dependencies**
1. Upload project with incomplete package.json (missing dependencies)
2. **Expected**: Pipeline fails at building stage, logs show npm install errors

**Step 4: Port Conflict**
1. Manually start a Docker container on port 5000
2. Upload Node.js project (default port 5000)
3. **Expected**: Pipeline auto-finds alternate port (5001, 5002, etc.)

### Test Scenario 10: Re-run Pipeline

**Step 1: Failed Project Re-run (Student)**
1. Student has a failed project
2. Click "Re-run Pipeline" button
3. **Expected**: New pipeline run starts, old logs preserved

**Step 2: Successful Project Re-run (Teacher)**
1. Login as teacher
2. View any student's successful project
3. Click "Re-run" button (teachers can re-run successes)
4. **Expected**: Pipeline runs again, achievement might be re-awarded

**Step 3: View Pipeline History**
1. After multiple re-runs, click "View Logs"
2. See "Run Selector" dropdown
3. Select "Run #2", "Run #1", etc.
4. **Expected**: Can view logs from last 3 runs

### Performance Testing

**Load Test: Multiple Users**
1. Open 5 browser windows (different students)
2. Each uploads a project simultaneously
3. **Monitor**: 
   - Queue length in backend logs
   - System resource usage (Docker stats)
   - All projects eventually complete successfully

**Resource Test: Large Repository**
1. Upload project with large repo (>100MB)
2. **Monitor**: Build timeout (10 min default), memory usage
3. **Expected**: Pipeline handles or fails gracefully with clear error

### Bug Reproduction Guide

**If You Find a Bug**:
1. **Note**: Exact steps to reproduce
2. **Capture**: Screenshots or screen recording
3. **Check Logs**:
   - Browser console (F12)
   - Backend terminal output
   - MongoDB queries (if database-related)
   - Docker logs: `docker logs <container_name>`
4. **Context**: What were you trying to do? What happened vs. what should happen?

### Automated Testing (Future Enhancement)

**Backend Tests** (using Jest/Mocha):
```bash
# Example test structure (not implemented yet)
npm test

# Tests would cover:
- API endpoints (CRUD operations)
- Authentication & Authorization
- Achievement award logic
- Pipeline queue management
- Evaluation submission uniqueness
```

**Frontend Tests** (using React Testing Library):
```bash
# Example test structure (not implemented yet)
npm test

# Tests would cover:
- Component rendering
- Form validation
- API calls and data fetching
- User interactions (clicks, form submissions)
- Route protection
```

## ☁️ AWS Deployment Guide

### Prerequisites

- AWS Account with EC2, S3, RDS access
- Domain name (optional but recommended)
- Basic knowledge of Linux/Ubuntu server management

### Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│                 AWS Cloud                        │
│                                                  │
│  ┌──────────────┐        ┌──────────────┐      │
│  │  EC2 Instance│        │  EC2 Instance│      │
│  │  (Backend)   │◄──────►│  (Frontend)  │      │
│  │  Node.js +   │        │  Nginx +     │      │
│  │  Docker      │        │  Static      │      │
│  └───────┬──────┘        └──────────────┘      │
│          │                                       │
│  ┌───────▼──────┐        ┌──────────────┐      │
│  │  RDS MongoDB │        │  S3 Bucket   │      │
│  │  (Database)  │        │  (Backups)   │      │
│  └──────────────┘        └──────────────┘      │
│                                                  │
└─────────────────────────────────────────────────┘
```

### Step 1: Launch EC2 Instance for Backend

**1. Create EC2 Instance**:
- AMI: Ubuntu Server 22.04 LTS
- Instance Type: t3.medium (2 vCPU, 4GB RAM) minimum, t3.large (2 vCPU, 8GB RAM) recommended
- Storage: 30GB gp3 SSD
- Security Group Rules:
  - SSH (22) - Your IP only
  - HTTP (80) - Anywhere
  - HTTPS (443) - Anywhere
  - Custom TCP (5000) - Frontend EC2 IP
  - Custom TCP (27017) - Backend EC2 IP (MongoDB)

**2. Connect to Instance**:
```bash
ssh -i your-key.pem ubuntu@<ec2-public-ip>
```

**3. Install Dependencies**:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version  # Should show v18.x
npm --version

# Install Docker
sudo apt install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu  # Add user to docker group
# Logout and login again for docker group to take effect

# Install Git
sudo apt install -y git

# Install PM2 (process manager)
sudo npm install -g pm2
```

**4. Clone Backend Repository**:
```bash
cd /home/ubuntu
git clone <your-repo-url>
cd Mini_Project/backend
npm install --production
```

**5. Configure Environment**:
```bash
nano .env
```

Add the following configuration:
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb://localhost:27017/cicd_platform
JWT_SECRET=<generate-strong-secret-here>
JWT_EXPIRES_IN=7d
CORS_ORIGINS=http://<frontend-domain>,https://<frontend-domain>
CLEANUP_ENABLED=true
BUILD_TIMEOUT_MS=600000
GIT_CLONE_RETRIES=3
DOCKER_MEMORY=512m
DOCKER_CPU=0.5
```

**6. Install MongoDB**:
```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongosh --eval "db.version()"
```

**7. Start Backend with PM2**:
```bash
cd /home/ubuntu/Mini_Project/backend

# Start application
pm2 start src/app.js --name cicd-backend

# Save PM2 process list
pm2 save

# Setup PM2 startup script (auto-start on boot)
pm2 startup
# Run the command it outputs

# View logs
pm2 logs cicd-backend
```

**8. Configure Nginx as Reverse Proxy**:
```bash
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/cicd-backend
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name <your-domain-or-ip>;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/cicd-backend /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 2: Deploy Frontend (Option A: Same EC2)

**1. Build Frontend Locally**:
```bash
cd frontend
npm install
npm run build
# This creates dist/ folder
```

**2. Upload to EC2**:
```bash
# From your local machine
scp -r dist/* ubuntu@<ec2-ip>:/var/www/cicd-frontend/
```

**3. Configure Nginx for Frontend**:
```bash
# On EC2
sudo mkdir -p /var/www/cicd-frontend
sudo chown ubuntu:ubuntu /var/www/cicd-frontend

# Edit Nginx config
sudo nano /etc/nginx/sites-available/cicd-frontend
```

Add:
```nginx
server {
    listen 80;
    server_name <your-frontend-domain>;
    root /var/www/cicd-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/cicd-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 3: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured by default
# Test renewal
sudo certbot renew --dry-run
```

### Step 4: Monitoring & Maintenance

**1. Monitor System Resources**:
```bash
# Check Docker containers
docker ps
docker stats

# Check PM2 processes
pm2 status
pm2 monit

# Check disk usage
df -h

# Check memory
free -m
```

**2. View Logs**:
```bash
# Application logs
pm2 logs cicd-backend

# Nginx logs
sudo tail -f /var/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# MongoDB logs
sudo journalctl -u mongod
```

**3. Cleanup Docker Resources**:
```bash
# Remove unused images
docker image prune -a

# Remove stopped containers
docker container prune

# Remove unused volumes
docker volume prune

# Full cleanup (careful!)
docker system prune -a
```

**4. Database Backup**:
```bash
# Create backup directory
mkdir -p /home/ubuntu/backups

# Backup MongoDB
mongodump --db cicd_platform --out /home/ubuntu/backups/$(date +%Y%m%d)

# Compress backup
tar -czf /home/ubuntu/backups/backup-$(date +%Y%m%d).tar.gz /home/ubuntu/backups/$(date +%Y%m%d)

# Setup cron job for daily backups
crontab -e

# Add this line (backup at 2 AM daily)
0 2 * * * mongodump --db cicd_platform --out /home/ubuntu/backups/$(date +\%Y\%m\%d) && tar -czf /home/ubuntu/backups/backup-$(date +\%Y\%m\%d).tar.gz /home/ubuntu/backups/$(date +\%Y\%m\%d)
```

### Step 5: Security Hardening

**1. Firewall (UFW)**:
```bash
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS
sudo ufw enable
sudo ufw status
```

**2. Fail2Ban (Prevent Brute Force)**:
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

**3. Automatic Security Updates**:
```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

**4. MongoDB Security**:
```bash
# Edit MongoDB config
sudo nano /etc/mongod.conf
```

Add authentication:
```yaml
security:
  authorization: enabled

net:
  bindIp: 127.0.0.1  # Only localhost
```

Create MongoDB admin user:
```bash
mongosh
> use admin
> db.createUser({
    user: "admin",
    pwd: "<strong-password>",
    roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
  })
> exit
```

Update .env with authenticated MongoDB URL:
```env
MONGO_URI=mongodb://admin:<password>@localhost:27017/cicd_platform?authSource=admin
```

### Critical AWS Deployment Fixes

**Important**: The following fixes were implemented to prevent production issues:

1. ✅ **Docker Resource Limits**: 512MB RAM, 0.5 CPU (prevents EC2 OOM crashes)
2. ✅ **Project-Scoped Cleanup**: Only removes containers for specific project (prevents breaking other services)
3. ✅ **No Global Docker Prune**: Removed system-wide prune (prevents destroying MongoDB containers)
4. ✅ **GitHub URL Validation**: Prevents shell injection attacks
5. ✅ **Server Restart Recovery**: Auto-resets stuck projects on server restart
6. ✅ **Queue Size Limit**: Max 10 projects in queue (prevents resource exhaustion)

### Troubleshooting AWS Deployment

**Issue: Pipeline fails with "Docker not found"**
```bash
# Verify Docker is running
sudo systemctl status docker

# Restart Docker
sudo systemctl restart docker

# Add user to docker group
sudo usermod -aG docker ubuntu
# Logout and login again
```

**Issue: MongoDB connection error**
```bash
# Check MongoDB status
sudo systemctl status mongod

# View MongoDB logs
sudo journalctl -u mongod

# Restart MongoDB
sudo systemctl restart mongod
```

**Issue: Port 5000 already in use**
```bash
# Find process using port 5000
sudo lsof -i :5000

# Kill process
sudo kill -9 <PID>

# Or change PORT in .env
```

**Issue: PM2 process crashes**
```bash
# View error logs
pm2 logs cicd-backend --err

# Restart process
pm2 restart cicd-backend

# Reset and restart
pm2 delete cicd-backend
pm2 start src/app.js --name cicd-backend
pm2 save
```

**Issue: High memory usage**
```bash
# Check Docker container stats
docker stats

# Stop old containers
docker stop $(docker ps -q)

# Clean up images
docker system prune -a

# Restart EC2 instance if needed
sudo reboot
```

### Production Checklist

Before going live, verify:

- [ ] Environment variables set correctly (check JWT_SECRET, MONGO_URI)
- [ ] MongoDB authentication enabled
- [ ] SSL certificate installed (HTTPS)
- [ ] Firewall configured (UFW enabled)
- [ ] PM2 startup script configured (auto-restart on reboot)
- [ ] Nginx reverse proxy working
- [ ] Docker resource limits in place (512MB, 0.5 CPU)
- [ ] Daily backup cron job set up
- [ ] CORS origins include production domain
- [ ] Rate limiting enabled
- [ ] Logs being written to proper location
- [ ] Disk space sufficient (at least 10GB free)
- [ ] Security groups configured (EC2 only allows necessary ports)
- [ ] Domain DNS pointing to EC2 IP (if using domain)
- [ ] Test deployment of all 6 project types
- [ ] Monitor initial deployments for issues

### Performance Recommendations

**For High Traffic**:
- Use t3.large or larger EC2 instance (8GB RAM minimum)
- Consider separate EC2 for MongoDB (or use AWS DocumentDB)
- Use S3 for Docker image storage
- Implement Redis for caching
- Use AWS Load Balancer for multiple backend instances
- Set up CloudWatch monitoring and alarms

**Cost Optimization**:
- Use t3 instances (burstable, cost-effective)
- Enable EC2 auto-stop during non-class hours
- Use spot instances for non-critical workloads
- Monitor Docker image size (optimize Dockerfiles)
- Clean up old Docker images weekly

**Scaling Strategy**:
- Start with t3.medium (4GB RAM)
- Monitor CPU and memory usage with CloudWatch
- Scale vertically if queue length consistently > 5
- Consider horizontal scaling (multiple backend instances) for >100 concurrent users

## 📊 API Endpoints
- **JWT Authentication**: Secure token-based authentication with 7-day expiry
- **Role-Based Authorization**: Middleware for staff/admin-only endpoints
- **Rate Limiting**: Configurable limits per endpoint (100 req/15min default)
- **Login Rate Limiting**: Separate stricter limits for auth endpoints (50 req/15min)
- **CORS Protection**: Configurable allowed origins

## 🏆 Achievement System (50+ Badges)

### Complete Badge Categories:

#### 1. **Milestone Achievements** (8 badges)
Progressive deployment milestones from first project to 50 deployments:
- 🚀 **First Steps** (1 project) - 50 points, Common
- ✅ **First Success** (1 success) - 100 points, Common
- 🌟 **Rising Star** (3 successes) - 150 points, Common
- 🏆 **Veteran Developer** (5 successes) - 250 points, Rare
- 👑 **Deployment Master** (10 successes) - 500 points, Epic
- 💎 **CI/CD Expert** (15 successes) - 750 points, Epic
- ⭐ **DevOps Legend** (25 successes) - 1000 points, Legendary
- 🔥 **Ultimate Champion** (50 successes) - 2000 points, Legendary

#### 2. **Expertise Achievements** (15 badges)
Technology-specific badges across 5 domains:
- **Web Development** (3): Web Developer, Web Expert, Web Master
- **Machine Learning** (3): ML Pioneer, AI Specialist, AI Master
- **Network Engineering** (2): Network Engineer, Network Expert
- **Script Development** (2): Script Writer, Automation Master
- **App Development** (2): App Builder, App Master
- **API Development** (2): API Developer, API Architect
- **Full-Stack** (1): Full-Stack Developer

#### 3. **Versatility Achievements** (4 badges)
Multi-technology mastery:
- 🎯 **Versatile Developer** (3 different types) - 200 points
- 🌈 **Polyglot** (4 different types) - 400 points
- 🎨 **Multi-Stack Pro** (5 different types) - 600 points
- ⚡ **Full Stack Master** (all 6 types) - 1000 points

#### 4. **Persistence Achievements** (3 badges)
Recovery and determination:
- 🔧 **Debugger** (1 failed, then 1 success) - 100 points
- 💪 **Persistent Developer** (3+ retries on same project) - 250 points
- 🛡️ **Resilient Warrior** (5+ failed, 10+ success) - 500 points

#### 5. **Speed Achievements** (3 badges)
Fast deployment times:
- ⚡ **Quick Deploy** (<3 mins) - 150 points
- 🏃 **Speed Demon** (<2 mins) - 300 points
- ⚡ **Lightning Fast** (<1 min) - 600 points

#### 6. **Streak Achievements** (3 badges)
Consecutive successes:
- 🔥 **On Fire** (3 consecutive) - 200 points
- 🌟 **Hot Streak** (5 consecutive) - 400 points
- 📅 **Weekly Warrior** (deployment each day for 7 days) - 800 points

#### 7. **Quality Achievements** (3 badges)
High success rates:
- ✨ **Quality Assured** (80% success, 5+ projects) - 300 points
- 💎 **Perfectionist** (90% success, 10+ projects) - 600 points
- 👑 **Flawless Master** (95% success, 15+ projects) - 1000 points

#### 8. **Special Achievements** (3 badges)
Time-based and milestone:
- 🦉 **Night Owl** (deploy 10PM-6AM) - 150 points
- 🌅 **Early Bird** (deploy 5AM-8AM) - 150 points
- 💯 **Century Club** (100 total deployments) - 2500 points

### How Achievement System Works:
- ✅ **Auto-Award**: Automatically granted when criteria met after successful deployment
- 🔄 **Real-time Check**: System checks all 50+ criteria after each pipeline completion
- 📊 **Point System**: Each badge has points based on difficulty/rarity
- 🏅 **Rarity Levels**: Common, Rare, Epic, Legendary
- 📈 **Leaderboard**: Rankings by total points with student names and badge counts
- 🔔 **Notifications**: Toast notifications when new achievements unlocked

## � Pipeline System

### Pipeline Stages (State Machine)

The CI/CD pipeline follows explicit stages with automatic state transitions:

```
PROJECT CREATED
    ↓
📋 QUEUED
    ↓ (when pipeline slot available)
📥 CLONING (Git clone from GitHub)
    ↓
🔨 BUILDING (Docker image build, npm install, dependencies)
    ↓
🚀 DEPLOYING (Container start, health check)
    ↓
✅ SUCCESS  or  ❌ FAILED
```

### Stage Details:

| Stage | Duration | Icon | Description |
|-------|----------|------|-------------|
| **queued** | 0-60s | 📋 | Waiting in pipeline queue (other project running) |
| **cloning** | 5-30s | 📥 | Git clone repository, retry logic (3 attempts) |
| **building** | 30-300s | 🔨 | Docker build, install dependencies, create image |
| **deploying** | 5-15s | 🚀 | Start container, port mapping, health check |
| **success** | - | ✅ | Container running, project accessible via URL |
| **failed** | - | ❌ | Error occurred, check logs for details |

### Global Pipeline Queue

**Why**: Prevents VM crashes from concurrent Docker builds and resource conflicts.

**How It Works**:
1. Only ONE pipeline runs at a time (global lock)
2. Other projects automatically queue up (FIFO order)
3. When current pipeline finishes, next project starts automatically
4. Queue position visible in frontend (e.g., "Position: 2")

**Implementation**:
- Global lock object in `pipelineRunner.js`
- Queue array stores waiting project IDs
- Automatic queue processing on completion
- Students see "queued" status with position

### Log Rotation System

**Why**: Prevents MongoDB 16MB document size limit and database bloat.

**How It Works**:
1. Each pipeline run gets unique `runNumber` (auto-incremented)
2. Logs stored in `pipelineRuns` array (not appended to single field)
3. System keeps **last 3 runs only** (oldest auto-deleted)
4. Each run includes: logs, timestamps, status, runNumber

**Benefits**:
- No log accumulation over time
- Recent history preserved for debugging
- Students can view last 3 deployment attempts
- Database stays lean and fast

### Docker Resource Limits

**Why**: Prevents single container from consuming all system resources.

**Configured Limits**:
- **Memory**: 512MB RAM per container
- **CPU**: 0.5 CPU cores (50% of one core)
- **Timeout**: 10 minutes build timeout
- **Max Buffer**: 50MB command output buffer

**Implementation**:
```bash
docker run -d \
  --memory="512m" \
  --cpus="0.5" \
  --name ci-project-123 \
  -p 8080:5000 \
  image-name
```

### Auto-Cleanup System

**Before Each Deployment**:
1. Scan for all containers starting with `ci-` prefix
2. Stop each old container (10s timeout)
3. Remove stopped containers
4. Free up ports and resources
5. Log cleanup actions

**Benefits**:
- Prevents port conflicts
- Frees system resources
- No manual intervention needed
- Clean slate for each deployment

## 📁 Project Types & Auto-Detection

### Supported Project Types (6)

#### 1. **Web Application** (`web`)
- Frontend frameworks: React, Vue, Angular, HTML/CSS/JS
- Auto-detects: `package.json`, `index.html`, `src/` folder
- Default Port: 3000 (Vite/React) or 80 (static)
- Example: React apps, Vue.js projects, Angular apps

#### 2. **API/Backend** (`api`)
- Backend frameworks: Express, Flask, FastAPI, Django
- Auto-detects: API routes, `server.js`, `app.py`
- Default Port: 5000 (Node) or 8000 (Python)
- Example: REST APIs, GraphQL servers, microservices

#### 3. **Full-Stack** (`fullstack`)
- Combined frontend + backend in monorepo
- Auto-detects: Both frontend/ and backend/ folders
- Ports: Frontend (3000) + Backend (5000)
- Builds both parts, connects API_URL automatically
- Example: MERN/MEAN stack, Next.js with API routes

#### 4. **Static Website** (`static`)
- Pure HTML/CSS/JS with no build process
- Auto-detects: `index.html` without package.json
- Port: 80 (nginx container)
- Example: Landing pages, documentation sites, portfolios

#### 5. **Script/Tool** (`script`)
- Python scripts, automation tools, CLI utilities
- Auto-detects: `.py` files, `requirements.txt`, no web server
- No port mapping (runs and exits)
- Example: Data processing, automation scripts, utilities

#### 6. **ML Notebook** (`ml-notebook`)
- Jupyter notebooks (.ipynb files)
- Auto-detects: Searches 3 directories deep for `.ipynb`
- **Special Handling**: Skips Docker deployment entirely
- Status: Marked as "review-only" instead of "success"
- Preview: Read-only HTML rendering via nbconvert
- Example: Data analysis, ML models, research notebooks

### Project Type Selection

**Student Upload**:
- Select type from dropdown during project creation
- System validates type matches repository structure
- Auto-detection helps verify correct type

**Auto-Detection Logic**:
```javascript
// System checks in order:
1. .ipynb files → ml-notebook
2. frontend/ + backend/ folders → fullstack
3. package.json + src/ → web
4. server.js/app.js/index.js → api
5. index.html only → static
6. .py files + requirements.txt → script
```

### Type-Specific Dockerfiles

Each type gets custom Dockerfile generation:
- **Web**: Node base, npm install, Vite/React build
- **API**: Node/Python base, install dependencies, expose port
- **Full-Stack**: Multi-stage build, frontend + backend
- **Static**: Nginx alpine, copy HTML files
- **Script**: Python base, install packages, run script
- **ML-Notebook**: No Dockerfile (special handling)

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (v5 or higher)
- **Docker Desktop** (running)
- **Git**

## 🛠️ Installation

### 1. Clone the Repository

```bash
cd Mini_Project
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in backend folder:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/cicd_platform

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# CORS Origins (comma-separated)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:5174

# Rate Limiting
RATE_LIMIT_WINDOW_MINUTES=15
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_WINDOW_MINUTES=15
LOGIN_RATE_LIMIT_MAX=50

# Pipeline Configuration
CLEANUP_ENABLED=true
GIT_CLONE_RETRIES=3
BUILD_TIMEOUT_MS=600000

# GitHub Token (optional - for private repos)
# GITHUB_TOKEN=your_github_personal_access_token
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create `.env` file in frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB

```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
# OR
brew services start mongodb-community
```

### 5. Start Docker Desktop

Make sure Docker Desktop is running before deploying projects.

## 🚀 Running the Application

### Start Backend Server

```bash
cd backend
npm start
# OR for development with auto-restart
npm run dev
```

Backend will run on: http://localhost:5000

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on: http://localhost:5173

## 👥 User Roles & Access

### Creating Users

Register through the application at `/register` or use the API:

```javascript
POST http://localhost:5000/api/users/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // or "staff" or "admin"
}
```

### Role Capabilities:

#### **Student** 👨‍🎓
**Dashboard Features**:
- View all personal projects in grid/table view
- See deployment status with real-time updates
- Track achievements (earned + locked badges)
- View leaderboard ranking
- Profile and settings access

**Project Management**:
- Upload new projects via GitHub repo link
- Select project type (web, api, fullstack, static, script, ml-notebook)
- View detailed logs (last 3 pipeline runs)
- Re-run failed deployments
- Access live project URLs (when deployed successfully)
- View teacher feedback on own projects (hidden by default)

**Achievement System**:
- Track 50+ badges across 8 categories
- View progress toward locked achievements
- See total points and leaderboard rank
- Get notifications when new badges earned

**Restrictions**:
- Can only view/manage own projects
- Cannot see other students' work
- Cannot access analytics or user management
- Cannot provide feedback

#### **Teacher/Staff** 👨‍🏫
**Dashboard Features**:
- View all students' projects (table view with filters)
- See student names and project counts
- Access student details and project history
- Analytics dashboard with charts and metrics
- Quick search and filter by student/status

**Project Management**:
- View any student's project details and logs
- Re-run ANY student's deployment (success or failed)
- View deployment history (last 3 runs per project)
- Access live preview URLs
- View ML notebook previews

**Feedback System**:
- Provide structured feedback on student projects
- Select verdict (excellent/good/needs_improvement/not_working)
- Tag categories (code, docker, database, auth, ui, performance, logic)
- Write detailed comments (max 500 characters)
- Edit or delete own feedback

**Analytics Access**:
- View student performance metrics
- Track success/failure rates
- Monitor deployment patterns
- See most active students
- Access system-wide statistics

**Restrictions**:
- Cannot modify user roles
- Cannot delete users
- Cannot access system configuration

#### **Admin** 👑
**Full System Access**:
- Everything teachers can do, plus:
- User management (view/edit/delete users)
- Change user roles (student ↔ staff ↔ admin)
- View all system users in table view
- Access complete system analytics
- Manage achievement system
- View all feedback across platform

**User Management**:
- View user list with roles and registration dates
- Edit user details (name, email, role)
- Delete users (with confirmation)
- Promote/demote user roles
- Monitor user activity

**System Oversight**:
- Complete project oversight
- Global analytics dashboard
- System health monitoring
- Database statistics
- Achievement distribution data

### Role Hierarchy:

```
Admin (Full Access)
  ↓
Staff/Teacher (View All + Feedback + Analytics)
  ↓
Student (Own Projects Only)
```

### Permission Matrix:

| Feature | Student | Staff | Admin |
|---------|---------|-------|-------|
| Upload Projects | ✅ Own | ❌ | ❌ |
| View Own Projects | ✅ | ✅ | ✅ |
| View All Projects | ❌ | ✅ | ✅ |
| Re-run Own Failed | ✅ | ✅ | ✅ |
| Re-run Any Project | ❌ | ✅ | ✅ |
| View Achievements | ✅ Own | ✅ All | ✅ All |
| Leaderboard | ✅ | ✅ | ✅ |
| Provide Feedback | ❌ | ✅ | ✅ |
| View Feedback | ✅ Own | ✅ All | ✅ All |
| Analytics Dashboard | ❌ | ✅ | ✅ |
| User Management | ❌ | ❌ | ✅ |
| Change Roles | ❌ | ❌ | ✅ |
| Delete Users | ❌ | ❌ | ✅ |

## � Tech Stack

### Backend
- **Runtime**: Node.js (v16+)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: 
  - Helmet.js (HTTP headers)
  - express-mongo-sanitize (NoSQL injection prevention)
  - xss-clean (XSS attack prevention)
  - express-rate-limit (DDoS protection)
- **Validation**: express-validator
- **Logging**: Morgan
- **Containerization**: Docker
- **Process Management**: Child process for Git/Docker commands

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: Context API (AuthContext)

### DevOps & Infrastructure
- **Containerization**: Docker (image builds, deployments)
- **Version Control**: Git (GitHub integration)
- **ML Notebook Rendering**: Jupyter nbconvert
- **CSV Export**: json2csv
- **Development**: Nodemon (backend), Vite HMR (frontend)

### Database Structure
- **Collections**: Users, Projects, Achievements, Evaluations, EvaluationSubmissions
- **Indexes**: Optimized compound indexes for queries
- **Relationships**: Referenced documents with population
- **Validation**: Mongoose schema validation

## 📁 Detailed File Structure

```
Mini_Project/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── achievementController.js        # Achievement logic & auto-award
│   │   │   ├── achievementControllerEnhanced.js # 50+ badge definitions
│   │   │   ├── evaluationController.js         # Create evaluations, grade submissions
│   │   │   └── projectController.js            # Project CRUD, logs, feedback, notebook preview
│   │   ├── models/
│   │   │   ├── User.js                         # User schema with bcrypt hashing
│   │   │   ├── Project.js                      # Project schema with pipeline runs, feedback
│   │   │   ├── Achievement.js                  # Achievement schema with indexes
│   │   │   ├── Evaluation.js                   # Evaluation schema (name, marks, status)
│   │   │   └── EvaluationSubmission.js         # Submission schema (unique constraint)
│   │   ├── routes/
│   │   │   ├── users.js                        # Auth, register, login, user management
│   │   │   ├── projects.js                     # CRUD, run pipeline, logs, feedback, preview
│   │   │   ├── achievements.js                 # Get achievements, leaderboard, award
│   │   │   └── evaluations.js                  # Create, grade, submit, CSV export
│   │   ├── middlewares/
│   │   │   ├── auth.js                         # JWT verification (protect middleware)
│   │   │   └── roleAuth.js                     # Role-based authorization (authorize middleware)
│   │   ├── pipeline/
│   │   │   └── pipelineRunner.js               # Complete CI/CD pipeline logic:
│   │   │                                       #   - Global queue (one-at-a-time execution)
│   │   │                                       #   - Git clone with retry (3 attempts)
│   │   │                                       #   - Docker build and deploy
│   │   │                                       #   - ML notebook detection & preview
│   │   │                                       #   - Auto cleanup old containers
│   │   │                                       #   - Resource limits (512MB, 0.5 CPU)
│   │   │                                       #   - Log rotation (last 3 runs)
│   │   │                                       #   - Port conflict resolution
│   │   │                                       #   - Health checks
│   │   ├── utils/
│   │   │   └── logger.js                       # Logging utilities
│   │   └── app.js                              # Express app configuration:
│   │                                           #   - Security middleware (helmet, CORS, sanitize)
│   │                                           #   - Rate limiting (general & auth)
│   │                                           #   - Body parsers
│   │                                           #   - Route mounting
│   │                                           #   - Error handling
│   │                                           #   - MongoDB connection
│   ├── package.json                            # Dependencies: express, mongoose, bcrypt, etc.
│   ├── .env                                    # Environment variables
│   └── NOTEBOOK_PREVIEW_SETUP.md               # ML notebook setup guide
│
├── frontend/
│   ├── public/                                 # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin/
│   │   │   │   ├── Dashboard.jsx               # Admin dashboard with user management
│   │   │   │   └── UserManagement.jsx          # CRUD operations on users
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx                   # Login form with validation
│   │   │   │   └── Register.jsx                # Registration form (multi-role)
│   │   │   ├── Shared/
│   │   │   │   ├── Navbar.jsx                  # Role-based navigation links
│   │   │   │   ├── Profile.jsx                 # User profile view/edit
│   │   │   │   ├── Settings.jsx                # User settings
│   │   │   │   ├── StatusBadge.jsx             # Color-coded status badges
│   │   │   │   ├── LoadingSpinner.jsx          # Loading UI component
│   │   │   │   ├── Toast.jsx                   # Toast notification system
│   │   │   │   ├── ErrorBoundary.jsx           # Error boundary for React errors
│   │   │   │   ├── NotFound.jsx                # 404 page
│   │   │   │   └── Unauthorized.jsx            # 403 page
│   │   │   ├── Student/
│   │   │   │   ├── Dashboard.jsx               # Student dashboard (projects + achievements)
│   │   │   │   ├── ProjectList.jsx             # Grid/table view of student projects
│   │   │   │   ├── ProjectUpload.jsx           # Upload new project form
│   │   │   │   ├── LogsViewer.jsx              # Detailed logs with:
│   │   │   │   │                               #   - Pipeline run selector (last 3)
│   │   │   │   │                               #   - Real-time polling (queued/building stages)
│   │   │   │   │                               #   - Re-run button
│   │   │   │   │                               #   - View feedback (students)
│   │   │   │   │                               #   - Add feedback form (teachers)
│   │   │   │   │                               #   - ML notebook preview button
│   │   │   │   ├── Achievements.jsx            # Achievement tracker with leaderboard
│   │   │   │   └── Evaluations.jsx             # View evaluations, submit projects, see grades
│   │   │   └── Teacher/
│   │   │       ├── Dashboard.jsx               # Teacher dashboard (all students' projects)
│   │   │       ├── StudentProjects.jsx         # Specific student's project list
│   │   │       ├── StudentDetails.jsx          # Student profile with analytics
│   │   │       ├── Analytics.jsx               # Charts and metrics:
│   │   │       │                               #   - Success/failure rates
│   │   │       │                               #   - Project type distribution
│   │   │       │                               #   - Student performance comparison
│   │   │       │                               #   - Deployment trends
│   │   │       ├── EvaluationManagement.jsx    # Create/edit/delete evaluations
│   │   │       └── EvaluationGrading.jsx       # Assign marks to submissions, CSV export
│   │   ├── context/
│   │   │   └── AuthContext.jsx                 # Global auth state (user, token, login, logout)
│   │   ├── config/
│   │   │   └── api.js                          # API endpoint definitions:
│   │   │                                       #   - auth (login, register, verify)
│   │   │                                       #   - projects (CRUD, run, logs, feedback, preview)
│   │   │                                       #   - achievements (get, leaderboard, award)
│   │   │                                       #   - evaluations (CRUD, submit, grade, CSV)
│   │   │                                       #   - admin (users management)
│   │   ├── utils/
│   │   │   ├── axios.js                        # Axios instance with interceptors
│   │   │   └── constants.js                    # Project types, status enums, colors
│   │   ├── styles/
│   │   │   └── globals.css                     # Tailwind directives + custom styles
│   │   ├── App.jsx                             # Main app with routes:
│   │   │                                       #   - Public: /, /login, /register
│   │   │                                       #   - Protected: /dashboard, /profile, /settings
│   │   │                                       #   - Student: /upload, /projects, /achievements, /evaluations
│   │   │                                       #   - Teacher: /teacher/*, /analytics
│   │   │                                       #   - Admin: /admin/*
│   │   └── main.jsx                            # React root with AuthProvider
│   ├── index.html                              # HTML template
│   ├── package.json                            # Dependencies: react, react-router-dom, axios, etc.
│   ├── vite.config.js                          # Vite configuration
│   ├── tailwind.config.js                      # Tailwind CSS configuration
│   ├── postcss.config.js                       # PostCSS configuration
│   └── .env                                    # Environment variables (VITE_API_URL)
│
├── README.md                                   # This comprehensive documentation
└── Other documentation files (archived)        # Now consolidated in README.md
```

### Key Components Explained:

#### **pipelineRunner.js** (1118 lines)
The heart of the CI/CD system. Handles:
- **Global Lock**: Ensures only one pipeline runs at a time
- **Queue System**: FIFO queue for waiting projects
- **Git Operations**: Clone with retry logic, depth control
- **Docker Operations**: Image build, container management, cleanup
- **Resource Management**: 512MB RAM, 0.5 CPU limits per container
- **Type Detection**: Auto-detects project type from structure
- **ML Notebooks**: Special handling for .ipynb files
- **Port Management**: Finds free ports, resolves conflicts
- **Cleanup**: Removes old containers, prunes images selectively
- **Health Checks**: Docker health monitoring
- **Recovery**: Resets stuck projects on server restart

#### **Achievement System** (achievementController.js + achievementControllerEnhanced.js)
- 50+ badge definitions across 8 categories
- Auto-award logic checks all criteria after deployments
- Leaderboard calculation with multiple sorting factors
- Stats aggregation (total points, badge counts by rarity)

#### **Feedback System** (Embedded in projectController.js + LogsViewer.jsx)
- Teachers provide verdict, categories, and comments
- Students view feedback (hidden by default, toggle button)
- Privacy: No teacher name shown to students
- Role-based permissions enforced

#### **Evaluation System** (evaluationController.js + EvaluationManagement.jsx + EvaluationGrading.jsx)
- Teachers create unlimited evaluations
- Students submit projects to evaluations
- Teachers grade submissions and export CSV reports
- Unique constraint prevents duplicate submissions

#### **Authentication Flow** (auth.js + AuthContext.jsx)
1. User logs in via `/api/users/login`
2. Backend verifies credentials and returns JWT
3. Frontend stores token in localStorage
4. AuthContext provides user state globally
5. Axios interceptor adds Authorization header
6. Protected routes check token validity
7. Role-based routes verify user.role

## 🔧 Configuration

### Achievement Auto-Award

Achievements are automatically awarded when projects complete successfully. The system checks 50+ different criteria including:
- Project milestones
- Expertise in different technologies
- Speed and consistency
- Quality metrics
- Special time-based achievements

### Docker Configuration

Projects are automatically containerized and deployed. The system:
- Auto-detects project type
- Generates Dockerfile
- Builds Docker image
- Runs container with port mapping
- Monitors deployment status

## � ML Notebook Support

### Overview

The platform supports Jupyter notebooks with **read-only preview** functionality. ML notebooks are detected automatically and handled with a special workflow that bypasses Docker deployment.

### How It Works

#### 1. **Upload & Detection**
- Student uploads project with type `ml-notebook`
- Pipeline scans repository for `.ipynb` files (searches up to 3 directories deep)
- First notebook found is selected for preview
- If no notebook found, pipeline fails with helpful error message

#### 2. **Special Processing**
- **Skips Docker Build**: No Dockerfile generation or container creation
- **Status**: Marked as "review-only" instead of "success"
- **No URL**: No live deployment URL (notebooks don't run servers)
- **Logs**: Show notebook detection and preview generation steps

#### 3. **Preview Generation**
- Uses `nbconvert` to convert .ipynb → HTML
- Sanitizes HTML (removes `<script>` tags, inline JavaScript)
- Adds Content Security Policy (CSP) headers
- Stores HTML temporarily for viewing
- Clean, professional GitHub/Kaggle-style rendering

#### 4. **Security Measures**
- **No Code Execution**: Displays last saved state only
- **HTML Sanitization**: Strips all JavaScript and unsafe elements
- **CSP Headers**: `script-src 'none'` prevents script injection
- **Sandboxed Iframe**: Isolated rendering context in frontend
- **Read-Only**: No editing, no kernel, no execution capabilities

### Preview Features

✅ **What's Rendered**:
- Markdown cells (formatted text, headings, lists)
- Code cells (syntax highlighted, no execution)
- Output cells (text output, dataframes, numbers)
- Plots and visualizations (matplotlib, seaborn, plotly)
- Images and media embedded in notebook
- Cell numbers and metadata

❌ **What's NOT Rendered**:
- Interactive widgets (ipywidgets)
- Dynamic JavaScript (D3.js, custom visualizations)
- Real-time code execution
- Kernel connections
- Edit capabilities

### Setup Requirements

**Server-Side** (Backend):

1. Install Python and nbconvert:
```bash
pip install nbconvert
```

2. Verify installation:
```bash
jupyter nbconvert --version
```

3. No additional configuration needed - pipeline auto-detects nbconvert

**For detailed setup instructions**, see: [backend/NOTEBOOK_PREVIEW_SETUP.md](backend/NOTEBOOK_PREVIEW_SETUP.md)

### Student Workflow

1. **Create Notebook Locally**
   - Use Jupyter Lab/Notebook on your machine
   - Write code, run cells, generate visualizations
   - Save notebook with all outputs visible

2. **Ensure Outputs Are Saved**
   - Run all cells before saving
   - Verify plots and outputs display in Jupyter
   - Commit notebook with outputs to Git

3. **Push to GitHub**
   - Create public GitHub repository
   - Push .ipynb file (can be in subdirectory)
   - Add README with project description

4. **Upload to Platform**
   - Click "Upload Project" in student dashboard
   - Enter GitHub repository URL
   - **Select type: `ml-notebook`** (important!)
   - Add project name and description
   - Submit

5. **View Preview**
   - Wait for pipeline completion (status: "review-only")
   - Click "View Notebook Preview" button
   - See read-only HTML rendering in browser
   - Share preview URL with teacher

### Teacher Workflow

#### Review Notebook:

**Option 1: Platform Preview (Quick Review)**
1. Navigate to student projects dashboard
2. Find student's notebook project
3. Click on project to view details
4. Click "View Notebook Preview" button
5. Review notebook in browser (read-only)
6. See markdown, code, outputs, plots

**Option 2: Clone Repository (Full Review)**
1. Copy GitHub repository URL from project details
2. Clone repository locally: `git clone <url>`
3. Open notebook in Jupyter Lab/Notebook
4. Run cells to verify functionality
5. Test with different data or parameters
6. Provide detailed feedback

#### Provide Feedback:
1. View project logs in platform
2. Scroll to "📝 Provide Feedback" section
3. Select verdict (excellent/good/needs_improvement/not_working)
4. Tag relevant categories (code, logic, performance)
5. Write detailed comment:
   - Code quality and organization
   - Algorithm correctness
   - Visualization effectiveness
   - Documentation quality
   - Results interpretation
6. Submit feedback

### API Endpoints

```javascript
// Get Notebook Preview HTML
GET /api/projects/:id/notebook-preview
// Returns: Sanitized HTML of notebook

// Headers include:
Content-Security-Policy: script-src 'none'; object-src 'none';
X-Content-Type-Options: nosniff
```

### Frontend Implementation

**Location**: `frontend/src/components/Student/LogsViewer.jsx`

**Preview Button**:
- Shows only for `ml-notebook` type projects
- Appears when status is "review-only"
- Opens preview in modal with sandboxed iframe
- Close button to exit preview

**Sandbox Attributes**:
```html
<iframe 
  sandbox="allow-same-origin"
  src="/api/projects/:id/notebook-preview"
  style="width: 100%; height: 80vh; border: none;"
/>
```

### Backend Implementation

**Detection**: `backend/src/pipeline/pipelineRunner.js`
```javascript
// Searches for .ipynb files
const findNotebook = (dir, depth = 0, maxDepth = 3) => {
  // Recursively scans directories
  // Returns first .ipynb file found
  // Stops at maxDepth to prevent deep scanning
};
```

**Preview Generation**: `backend/src/controllers/projectController.js`
```javascript
// Convert .ipynb to HTML using nbconvert
await runCmd(repoPath, 
  `jupyter nbconvert "${notebookPath}" --to html --stdout`,
  (chunk) => htmlContent += chunk
);

// Sanitize HTML
const sanitized = htmlContent
  .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  .replace(/on\w+="[^"]*"/g, '')
  .replace(/javascript:/gi, '');

// Return with CSP headers
```

### Troubleshooting

**Issue**: "nbconvert not found"
- **Solution**: Install with `pip install nbconvert`
- Verify: `jupyter nbconvert --version`

**Issue**: Preview shows no outputs
- **Solution**: Run all cells in Jupyter before saving
- Commit notebook with outputs to Git

**Issue**: Plots not displaying
- **Solution**: Use `%matplotlib inline` magic command
- Save notebook after plots are rendered

**Issue**: Pipeline fails to find notebook
- **Solution**: Place .ipynb in root or within 3 directories
- Check notebook file extension is `.ipynb`

**Issue**: Interactive widgets not working
- **Limitation**: ipywidgets require live kernel, not supported
- Use static visualizations instead (matplotlib, seaborn)

### Supported Libraries

✅ **Fully Supported**:
- pandas (dataframes display as tables)
- numpy (arrays show as text)
- matplotlib (plots render as images)
- seaborn (visualizations preserved)
- scikit-learn (model outputs as text)

⚠️ **Partially Supported**:
- plotly (static images only, no interactivity)
- altair (may lose interactivity)

❌ **Not Supported**:
- ipywidgets (requires live kernel)
- bokeh interactive (server-dependent)
- Custom JavaScript visualizations

## 👨‍🏫 Teacher Feedback System

### Overview
Teachers can provide structured feedback on student projects through a comprehensive form-based system integrated into the project logs viewer.

### Feedback Structure

#### 1. **Verdict** (Required)
Four levels of assessment:
- 🌟 **excellent** - Outstanding work, exceeds expectations
- ✅ **good** - Solid work, meets requirements well
- ⚠️ **needs_improvement** - Works but has issues to address
- ❌ **not_working** - Project has significant problems

#### 2. **Categories** (Optional)
Seven aspect tags for focused feedback:
- **code**: Code quality, structure, best practices
- **docker**: Containerization, Dockerfile quality
- **database**: Data modeling, queries, connections
- **auth**: Authentication, authorization, security
- **ui**: User interface, design, responsiveness
- **performance**: Speed, optimization, efficiency
- **logic**: Business logic, algorithms, functionality

#### 3. **Comment** (Required)
- Detailed text feedback (max 500 characters)
- Real-time character counter
- Markdown-style formatting supported
- Suggestions, praise, or constructive criticism

### Teacher Workflow

**Adding Feedback**:
1. Navigate to any student project
2. View project logs (status must be "success")
3. Scroll to "📝 Provide Feedback" section
4. Select verdict from dropdown
5. Optionally check category tags
6. Write detailed comment
7. Click "Submit Feedback"
8. See success confirmation

**Editing Feedback**:
- Only one feedback per project allowed
- Submitting again overwrites previous feedback
- Edit by resubmitting with new values

**Deleting Feedback**:
- Use DELETE endpoint: `DELETE /api/projects/:id/feedback`
- Admin and staff permissions required
- Students cannot delete feedback

### API Endpoints

```javascript
// Add or Update Feedback (Staff/Admin only)
POST /api/projects/:id/feedback
{
  "verdict": "good",
  "categories": ["code", "ui"],
  "comment": "Great work! Consider improving error handling."
}

// Get Project Feedback (Owner/Staff/Admin)
GET /api/projects/:id/feedback
// Returns: { verdict, categories, comment, reviewedBy, reviewedAt }

// Delete Feedback (Staff/Admin only)
DELETE /api/projects/:id/feedback
```

### Student View

**Feedback Display**:
- Hidden by default - "View Feedback" button appears if feedback exists
- Click button to expand/collapse feedback panel
- Shows verdict with color-coded badge
- Displays selected category chips
- Shows teacher comment in styled box
- Includes review date (not teacher name for privacy)

**Privacy**:
- Students DO NOT see teacher's name or email
- Only shows "reviewed by staff" in backend
- Focus on feedback content, not reviewer identity

### Feedback Visibility Rules

| User Type | Can Add | Can View | Can Delete |
|-----------|---------|----------|------------|
| Student | ❌ | ✅ Own Only | ❌ |
| Staff | ✅ Any | ✅ All | ✅ Own |
| Admin | ✅ Any | ✅ All | ✅ All |

### Frontend Implementation

**Location**: `frontend/src/components/Student/LogsViewer.jsx`

**Teacher Form** (Staff only):
- Appears below logs on successful projects
- Form with verdict dropdown, category checkboxes, comment textarea
- Submit button with loading state
- Character counter (500 max)
- Error/success toast notifications

**Student Display** (Students only):
- Toggle button: "View Feedback" / "Hide Feedback"
- Verdict badge with colors (green/blue/yellow/red)
- Category chips if any selected
- Comment text in bordered box
- Review timestamp

### Backend Implementation

**Model**: `backend/src/models/Project.js`
- Embedded `feedback` schema in Project model
- Fields: verdict, categories[], comment, reviewedBy, reviewedAt

**Controller**: `backend/src/controllers/projectController.js`
- `addFeedback()`: Create/update feedback
- `getFeedback()`: Retrieve feedback with permissions
- `deleteFeedback()`: Remove feedback (staff/admin only)

**Routes**: `backend/src/routes/projects.js`
- POST `/projects/:id/feedback` - Add/update
- GET `/projects/:id/feedback` - Retrieve
- DELETE `/projects/:id/feedback` - Delete

**Middleware**: Role-based access control
- `protect`: Verify JWT token
- `authorize('staff', 'admin')`: Check roles
- Permission checks in controller for viewing own vs all

### Example Usage

**Teacher adds feedback**:
```javascript
// Frontend
await api.projects.addFeedback(projectId, {
  verdict: 'good',
  categories: ['code', 'ui'],
  comment: 'Clean code structure. UI could use more polish.'
});
```

**Student views feedback**:
```javascript
// Frontend
const feedback = await api.projects.getFeedback(projectId);
// Shows: verdict badge, categories, comment, date
```

## �🐛 Troubleshooting

### Common Issues:

**1. "Failed to load data" errors:**
- Ensure MongoDB is running
- Check backend server is running on port 5000
- Verify .env configuration

**2. Docker errors:**
- Start Docker Desktop
- Check Docker is running: `docker ps`
- Ensure ports are not in use

**3. Achievement not unlocking:**
- Achievements are checked after successful deployment
- Check backend logs for achievement awards
- Some achievements require specific criteria (e.g., time of day, success rate)

**4. Frontend not connecting to backend:**
- Check VITE_API_URL in frontend .env
- Verify CORS_ORIGINS in backend .env includes frontend URL
- Check browser console for errors

### Reset Database (if needed):

```bash
# Stop MongoDB
# Delete data directory or drop database
mongosh
> use cicd_platform
> db.dropDatabase()
> exit
```

## 📊 API Endpoints

### Authentication (`/api/users`)
- `POST /register` - Register new user
  - Body: `{ name, email, password, role }`
  - Returns: User object + JWT token
  - Public access

- `POST /login` - User login
  - Body: `{ email, password }`
  - Returns: User object + JWT token
  - Rate limited: 50 requests per 15 minutes

- `GET /verify` - Verify JWT token
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ valid: true/false, user }`
  - Protected route

- `GET /me` - Get current user details
  - Headers: `Authorization: Bearer <token>`
  - Returns: Full user object with projects
  - Protected route

- `GET /` - Get all users (Admin/Staff only)
  - Query: `?role=student&search=john`
  - Returns: Array of users
  - Protected + Admin/Staff role required

- `GET /:id` - Get user by ID (Admin/Staff only)
  - Returns: Single user object with populated projects
  - Protected + Admin/Staff role required

- `PUT /:id` - Update user (Admin only)
  - Body: `{ name, email, role }`
  - Returns: Updated user object
  - Protected + Admin role required

- `DELETE /:id` - Delete user (Admin only)
  - Cascades: Deletes all user projects
  - Returns: Success message
  - Protected + Admin role required

### Projects (`/api/projects`)
- `GET /` - Get user's projects
  - Query: `?status=success&type=web&sort=-createdAt`
  - Returns: Array of projects (students: own, staff: all)
  - Protected route

- `POST /` - Create new project
  - Body: `{ name, description, type, repoLink }`
  - Types: web, api, fullstack, static, script, ml-notebook
  - Returns: Created project object
  - Protected route (students only)

- `GET /:id` - Get project details
  - Returns: Single project with populated student info
  - Protected route
  - Permission: Owner, staff, or admin

- `GET /:id/logs` - Get project logs
  - Returns: `{ logs, status, currentRunNumber, pipelineRuns }`
  - Protected route
  - Permission: Owner, staff, or admin

- `POST /:id/run` - Run/Re-run pipeline
  - Starts CI/CD pipeline for project
  - Queues if another pipeline is running
  - Returns: `{ message, status }`
  - Protected route
  - Permission: Owner (failed only), staff (any), admin (any)

- `DELETE /:id` - Delete project
  - Removes project and all pipeline runs
  - Returns: Success message
  - Protected route
  - Permission: Owner, admin

- `GET /:id/notebook-preview` - Get ML notebook HTML preview
  - Returns: Sanitized HTML of Jupyter notebook
  - Only for ml-notebook type projects
  - CSP headers for security
  - Protected route
  - Permission: Owner, staff, or admin

### Feedback (`/api/projects/:id/feedback`)
- `POST /:id/feedback` - Add/Update feedback (Staff/Admin only)
  - Body: `{ verdict, categories[], comment }`
  - Verdict: excellent, good, needs_improvement, not_working
  - Categories: code, docker, database, auth, ui, performance, logic
  - Comment: Required, max 500 characters
  - Returns: Updated project with feedback
  - Protected + Staff/Admin role required

- `GET /:id/feedback` - Get project feedback
  - Returns: `{ verdict, categories, comment, reviewedAt, reviewedBy }`
  - Protected route
  - Permission: Owner, staff, or admin

- `DELETE /:id/feedback` - Delete feedback (Staff/Admin only)
  - Removes feedback from project
  - Returns: Updated project
  - Protected + Staff/Admin role required

### Achievements (`/api/achievements`)
- `GET /` - Get all achievements (Admin only)
  - Returns: All 50+ achievement definitions
  - Protected + Admin role required

- `GET /me` - Get my achievements
  - Returns: `{ achievements: [], stats: { total, earned, points } }`
  - Protected route

- `GET /student/:id` - Get student achievements (Staff/Admin)
  - Returns: Specific student's achievements
  - Protected + Staff/Admin role required

- `GET /leaderboard` - Get achievement leaderboard
  - Query: `?limit=10`
  - Returns: Top students by points with badge counts
  - Protected route

- `POST /award` - Manually award achievement (Admin only)
  - Body: `{ userId, achievementId }`
  - Returns: Updated user with new achievement
  - Protected + Admin role required

### Admin (`/api/users` - Admin routes)
- `GET /users` - List all users with filtering
- `GET /users/:id` - Get specific user details
- `PUT /users/:id` - Update user (change role, name, email)
- `DELETE /users/:id` - Delete user and cascade projects

### Response Format

**Success Response**:
```json
{
  "success": true,
  "data": { /* result data */ },
  "message": "Optional success message"
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Error message",
  "details": "Optional additional details"
}
```

### Rate Limiting

- **General Endpoints**: 100 requests per 15 minutes
- **Login/Register**: 50 requests per 15 minutes
- **Feedback Endpoints**: 20 requests per 15 minutes
- Configured via environment variables

### Authentication

**Headers Required**:
```
Authorization: Bearer <jwt_token>
```

**Token Expiry**: 7 days (configurable via JWT_EXPIRES_IN)

**Token Payload**:
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "student|staff|admin",
  "iat": 1234567890,
  "exp": 1234567890
}
```

## 🎯 Best Practices

### For Students:

**Before Uploading**:
- ✅ Test project locally before deploying
- ✅ Ensure GitHub repository is public (or provide GITHUB_TOKEN)
- ✅ Select correct project type (web, api, fullstack, static, script, ml-notebook)
- ✅ Include proper dependency files:
  - Node: `package.json` with all dependencies
  - Python: `requirements.txt` with pinned versions
- ✅ For ML notebooks: Run all cells and save outputs before pushing

**Repository Structure**:
- Use clear folder structure (e.g., `src/`, `frontend/`, `backend/`)
- Include README with project description
- Add .gitignore to exclude node_modules, venv, .env
- For full-stack: Separate frontend/ and backend/ folders

**Deployment Tips**:
- Start with simple projects (static site, basic API)
- Check logs immediately if deployment fails
- Use "Re-run Pipeline" button to retry after fixes
- Don't spam re-runs - fix issues first, then retry

**Environment Variables**:
- Don't commit sensitive data (.env files)
- Use environment variables for configs
- Document required env vars in README

**Common Issues**:
- Missing package.json → Add with `npm init`
- Wrong port → Use process.env.PORT in code
- Dependencies not installed → Verify package.json/requirements.txt
- Build failures → Check logs for specific error messages

### For Teachers:

**Project Review Workflow**:
1. View student project in dashboard
2. Check deployment status and logs
3. Click "View Live" (if successful) or "View Notebook Preview" (ml-notebook)
4. Test functionality thoroughly
5. Provide structured feedback with verdict, categories, and comment
6. If needed, clone repository to run locally for deeper review

**Providing Effective Feedback**:
- Be specific in comments (mention files, functions, issues)
- Use categories to highlight focus areas
- Balance criticism with praise
- Suggest concrete improvements
- Reference logs or error messages if deployment failed

**Monitoring Students**:
- Use Analytics dashboard for class overview
- Track deployment success rates per student
- Identify students who need help (multiple failures)
- Celebrate achievements and milestones

**Re-running Projects**:
- Staff can re-run any project (useful for checking fixes)
- Re-run creates new pipeline run (doesn't affect history)
- Check logs to see if student fixed previous issues
- Provide follow-up feedback after re-deployment

**Best Practices**:
- Review projects within 24-48 hours of submission
- Encourage students to fix and re-deploy failed projects
- Use feedback system consistently across all reviews
- Monitor leaderboard to identify top performers

### For Admins:

**System Maintenance**:
- Monitor Docker disk usage: `docker system df`
- Clean old images periodically: `docker system prune -a`
- Check MongoDB disk usage and indexes
- Review logs for error patterns
- Monitor system resources (CPU, RAM, disk)

**Database Backups**:
```bash
# Backup
mongodump --db cicd_platform --out ./backups/$(date +%Y%m%d)

# Restore
mongorestore --db cicd_platform ./backups/20250101/cicd_platform
```

**User Management**:
- Review user registrations regularly
- Promote active students to staff if needed
- Remove inactive/duplicate accounts
- Monitor for abuse (too many failed deployments)

**Performance Optimization**:
- Keep max 3 pipeline runs per project (auto-handled)
- Clean up orphaned Docker containers: `docker container prune`
- Monitor pipeline queue length during peak times
- Consider scaling if queue consistently >5 projects

**Security**:
- Rotate JWT_SECRET periodically
- Monitor failed login attempts (rate limiting in place)
- Review admin access logs
- Keep dependencies updated: `npm audit` and `npm audit fix`

**Configuration Tuning**:
```env
# Increase for high load
RATE_LIMIT_MAX_REQUESTS=200
BUILD_TIMEOUT_MS=900000  # 15 min for complex builds

# Decrease for resource constraints
BUILD_TIMEOUT_MS=300000  # 5 min
```

### General Best Practices:

**Development Environment**:
- Use separate `.env` files for dev/staging/production
- Never commit `.env` files to Git
- Document all environment variables in README
- Use git branches for new features

**Git Workflow**:
- Commit frequently with meaningful messages
- Use branches for features/fixes
- Test before pushing to main/master
- Tag releases: `git tag v1.0.0`

**Docker Management**:
```bash
# View running containers
docker ps

# Stop all CI containers
docker stop $(docker ps -q --filter name=ci-)

# Clean up everything
docker system prune -a --volumes

# Check disk usage
docker system df
```

**Monitoring Pipeline Health**:
- Check `pipelineLock.queue.length` in logs
- Monitor average build times
- Track success/failure rates per project type
- Identify and fix common failure patterns

**Troubleshooting Workflow**:
1. Check application logs (frontend console, backend terminal)
2. Review Docker logs: `docker logs <container_name>`
3. Inspect project logs in database
4. Test Docker build manually in repo folder
5. Verify environment variables and configurations

## 📝 Recent Improvements

### Batch 1: Critical Infrastructure ✅
1. **Pipeline State Machine** - Explicit stages (queued → cloning → building → deploying → success/failed)
2. **Log Rotation System** - Keeps last 3 runs per project, prevents MongoDB 16MB limit
3. **Global Pipeline Queue** - One-at-a-time execution prevents VM crashes
4. **Docker Resource Limits** - 512MB RAM, 0.5 CPU per container
5. **Auto Cleanup** - Removes old containers before new deployments

### Frontend Fixes ✅
6. **Achievement API 404 Fix** - Fixed missing /api prefix in endpoints
7. **Staff Dashboard Names** - Shows actual student names (not "Unknown N/A")
8. **Teacher Re-run Capability** - Teachers can re-run any student project
9. **Removed Staff Live Links** - Forces teachers to re-run for fresh deployments
10. **Real-time Status Updates** - Polling for queued, cloning, building, deploying stages

### ML Notebook Support ✅
11. **Notebook Detection** - Auto-detects .ipynb files (3 levels deep)
12. **Read-only Preview** - nbconvert HTML generation with security
13. **Special Handling** - Skips Docker, marks as "review-only"
14. **Sandboxed Display** - CSP headers, HTML sanitization, iframe isolation

### Teacher Feedback System ✅
15. **Feedback Backend** - Embedded schema, POST/GET/DELETE endpoints
16. **Feedback UI** - Teacher form with verdict, categories, comment
17. **Student View** - Toggle button, hidden by default, privacy-focused
18. **Permission System** - Role-based access (staff add, students view own)

### Project Type Updates ✅
19. **Reduced to 6 Types** - web, api, fullstack, static, script, ml-notebook
20. **Auto-Detection** - Smart type detection from repo structure
21. **Type-Specific Dockerfiles** - Custom build strategies per type

### Achievement Enhancements ✅
22. **50+ Badges** - Comprehensive system across 8 categories
23. **Auto-Award System** - Checks all criteria after each deployment
24. **Leaderboard** - Rankings by points with badge counts
25. **Real-time Notifications** - Toast messages when badges unlocked

### Security & Performance ✅
26. **JWT Authentication** - 7-day expiry, secure token-based auth
27. **Rate Limiting** - Configurable limits per endpoint type
28. **Role-Based Access** - Middleware for staff/admin routes
29. **CORS Protection** - Configurable allowed origins

### UI/UX Improvements ✅
30. **Status Badges** - Color-coded with icons and animations
31. **Loading States** - Spinners and skeletons during data fetch
32. **Error Boundaries** - Graceful error handling in React
33. **Toast Notifications** - Success/error messages for actions
34. **Responsive Design** - Mobile-friendly with Tailwind CSS
35. **Dark Mode Ready** - CSS variables for theme support

### Analytics Dashboard ✅
36. **Student Performance** - Metrics per student (success rate, projects, achievements)
37. **Project Statistics** - Breakdown by type and status
38. **Deployment Trends** - Timeline charts and graphs
39. **Leaderboard Integration** - Top performers highlighted

### Monitoring & Logging ✅
40. **Pipeline Logs** - Detailed step-by-step execution logs
41. **Error Tracking** - Specific error messages in logs
42. **Build Duration** - Tracked and displayed per project
43. **Retry Count** - Monitor project retry attempts
44. **Last Run Timestamp** - Track deployment recency

### Code Quality ✅
45. **Modular Controllers** - Separated concerns (projects, achievements, users)
46. **Middleware System** - Reusable auth and role checks
47. **Error Handling** - Try-catch blocks with meaningful messages
48. **Input Validation** - Mongoose schemas with validators
49. **Code Comments** - Documented complex logic
50. **Consistent Naming** - camelCase for JS, kebab-case for files

## 🤝 Support

For issues or questions:
1. Check troubleshooting section
2. Review backend/frontend logs
3. Verify all services are running

## 📄 License

© 2025 CI/CD Platform. All rights reserved.

---

**Made with ❤️ for better DevOps education**
