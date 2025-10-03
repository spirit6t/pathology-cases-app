# Pathology Cases Management System

A comprehensive web application for managing annotated pathology cases with administrator controls and peer access management.

## Features

### For Administrators
- **Case Management**: Create, edit, and delete pathology cases
- **User Management**: Add new users, manage roles, and grant access permissions
- **Comprehensive Case Information**: Store detailed case data including:
  - Case number and patient information
  - Organ system and diagnosis
  - External consult availability
  - Case notes and clinical history

### For All Users
- **Case Viewing**: Browse and search through pathology cases
- **Advanced Search**: Filter cases by organ system, diagnosis, patient name, or case number
- **External Consult Tracking**: See which cases have external consultation available
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database for data persistence
- **JWT** authentication
- **bcrypt** for password hashing
- **CORS** enabled for cross-origin requests

### Frontend
- **React** with TypeScript
- **React Router** for navigation
- **Axios** for API communication
- **Lucide React** for icons
- **Modern CSS** with responsive design

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Quick Start

1. **Clone and navigate to the project directory:**
   ```bash
   cd pathology-cases-app
   ```

2. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5001) and frontend development server (port 3000).

4. **Access the application:**
   - Open your browser and go to `http://localhost:3000`
   - Use the default admin credentials:
     - **Username:** `admin`
     - **Password:** `admin123`

### Manual Setup (Alternative)

If you prefer to set up the servers manually:

1. **Backend setup:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Frontend setup (in a new terminal):**
   ```bash
   cd client
   npm install
   npm start
   ```

## Database Schema

The application uses SQLite with the following main tables:

### Users Table
- User authentication and role management
- Roles: `admin` (full access) and `viewer` (read-only access)

### Pathology Cases Table
- Case number (unique identifier)
- Patient information (name, age, gender, ID)
- Medical information (organ system, diagnosis)
- External consult availability
- Case notes and clinical history
- Audit trail (created/updated timestamps, created by)

### User Permissions Table
- Granular access control for specific cases
- Permission types and grant tracking

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Create new user (admin only)

### Cases Management
- `GET /api/cases` - Get all cases
- `GET /api/cases/:id` - Get specific case
- `POST /api/cases` - Create new case (admin only)
- `PUT /api/cases/:id` - Update case (admin only)
- `DELETE /api/cases/:id` - Delete case (admin only)
- `GET /api/cases/search?q=query` - Search cases

### User Management
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/:id` - Update user role (admin only)

### Permissions
- `POST /api/permissions/grant` - Grant access to specific cases (admin only)
- `GET /api/permissions/:userId` - Get user permissions

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Admin and viewer roles
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Server-side validation for all inputs

## Usage Guide

### For Administrators

1. **Managing Cases:**
   - Navigate to "All Cases" to view existing cases
   - Click "Add New Case" to create a new pathology case
   - Use the search and filter options to find specific cases
   - Edit or delete cases as needed

2. **Managing Users:**
   - Go to "User Management" to add new users
   - Assign roles (admin or viewer)
   - Update user permissions as needed

3. **Case Information:**
   - Fill in comprehensive case details including patient information
   - Specify organ system and diagnosis
   - Mark if external consultation is available
   - Add detailed case notes for clinical context

### For Viewers

1. **Browsing Cases:**
   - View all available pathology cases
   - Use search functionality to find specific cases
   - Filter by organ system or external consult availability

2. **Case Details:**
   - Click on cases to view detailed information
   - Access patient information and clinical notes
   - Check external consult availability

## Configuration

### Environment Variables

Create a `.env` file in the `server` directory:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5001
NODE_ENV=development
```

**Important:** Change the JWT secret in production!

### Database

The SQLite database (`pathology.db`) is automatically created in the server directory on first run. The database schema is initialized automatically.

## Production Deployment

### Backend Deployment

1. Build the frontend:
   ```bash
   cd client
   npm run build
   ```

2. Configure environment variables for production
3. Set up a proper database (PostgreSQL recommended for production)
4. Use a process manager like PM2
5. Set up SSL certificates
6. Configure reverse proxy (nginx)

### Security Considerations

- Change default admin password immediately
- Use strong JWT secrets
- Enable HTTPS in production
- Regular database backups
- Monitor access logs
- Consider additional authentication methods (2FA)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Publishing to GitHub

### Step 1: Create a GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in to your account
2. Click the "+" icon in the top right corner and select "New repository"
3. Fill in the repository details:
   - **Repository name**: `pathology-cases-management` (or your preferred name)
   - **Description**: `A comprehensive web application for managing annotated pathology cases with admin controls and peer access management`
   - **Visibility**: Choose Public or Private based on your needs
   - **Initialize**: Do NOT check "Add a README file" (we already have one)
4. Click "Create repository"

### Step 2: Connect Local Repository to GitHub

Run these commands in your project directory:

```bash
# Add the GitHub repository as remote origin
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual GitHub username and repository name.

### Step 3: Deploy to Production (Optional)

For production deployment, consider these platforms:

#### Option 1: Heroku (Recommended for beginners)
1. Create a [Heroku](https://heroku.com) account
2. Install Heroku CLI
3. Create a `Procfile` in the root directory:
   ```
   web: cd server && npm start
   ```
4. Deploy:
   ```bash
   heroku create your-app-name
   git push heroku main
   ```

#### Option 2: Railway
1. Connect your GitHub repository to [Railway](https://railway.app)
2. Railway will automatically detect the Node.js app and deploy it

#### Option 3: Vercel + Railway
- Deploy frontend to [Vercel](https://vercel.com)
- Deploy backend to Railway or Heroku
- Update frontend API URL to point to production backend

### Environment Variables for Production

Create these environment variables in your production platform:

```env
JWT_SECRET=your-super-secure-jwt-secret-for-production
PORT=5001
NODE_ENV=production
DATABASE_URL=your-production-database-url
```

## Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Note:** This application is designed for medical professionals and should be used in compliance with healthcare data protection regulations (HIPAA, GDPR, etc.). Ensure proper security measures are in place before using with real patient data.
