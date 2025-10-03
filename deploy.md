# Deployment Guide

## Quick GitHub Setup

1. **Create GitHub Repository**
   - Go to [GitHub.com](https://github.com) and create a new repository
   - Name it `pathology-cases-management` or your preferred name
   - Don't initialize with README (we already have one)

2. **Connect and Push**
   ```bash
   # In your project directory
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

3. **Verify Upload**
   - Check your GitHub repository to ensure all files are uploaded
   - The repository should show your README.md and all project files

## Production Deployment Options

### Option 1: Railway (Easiest)
1. Go to [Railway.app](https://railway.app)
2. Connect your GitHub account
3. Click "Deploy from GitHub repo"
4. Select your pathology cases repository
5. Railway will automatically detect the Node.js app and deploy it
6. Set environment variables in Railway dashboard:
   - `JWT_SECRET`: Generate a secure random string
   - `NODE_ENV`: `production`
   - `PORT`: `5001` (or let Railway set it)

### Option 2: Heroku
1. Create account at [Heroku.com](https://heroku.com)
2. Install Heroku CLI
3. Login: `heroku login`
4. Create app: `heroku create your-app-name`
5. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET=your-secure-secret
   heroku config:set NODE_ENV=production
   ```
6. Deploy: `git push heroku main`

### Option 3: Vercel (Frontend) + Railway (Backend)
1. Deploy backend to Railway (see Option 1)
2. Go to [Vercel.com](https://vercel.com)
3. Import your GitHub repository
4. In Vercel settings, add environment variable:
   - `REACT_APP_API_URL`: Your Railway backend URL
5. Update the frontend API URL in `client/src/contexts/AuthContext.tsx`

## Environment Variables for Production

Set these in your deployment platform:

```env
JWT_SECRET=your-super-secure-jwt-secret-at-least-32-characters-long
NODE_ENV=production
PORT=5001
```

## Security Considerations for Production

1. **Change Default Admin Password**
   - First login with `admin/admin123`
   - Immediately change the admin password through the UI

2. **Use Strong JWT Secret**
   - Generate a random 32+ character string
   - Never commit secrets to Git

3. **Enable HTTPS**
   - Most deployment platforms provide HTTPS by default
   - Ensure your app uses HTTPS in production

4. **Database Backup**
   - Consider using a managed database service
   - Set up regular backups if using SQLite

## Troubleshooting

### Common Issues:

1. **Port Issues**: Make sure your deployment platform sets the PORT environment variable
2. **Database Issues**: Ensure the database file has write permissions
3. **CORS Issues**: Check that frontend and backend URLs are correctly configured
4. **Build Failures**: Ensure all dependencies are in package.json

### Getting Help:
- Check deployment platform logs
- Verify environment variables are set correctly
- Test locally with production environment variables
