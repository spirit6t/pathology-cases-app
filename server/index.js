const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const Database = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database
const db = new Database();

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Routes

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    const user = await db.getUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/api/auth/register', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password required' });
    }

    const user = await db.createUser(username, email, password, role || 'viewer');
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ message: 'Username or email already exists' });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
});

// User management routes
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await db.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    // Update user role
    db.db.run(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, userId],
      function(err) {
        if (err) {
          console.error('Update user error:', err);
          return res.status(500).json({ message: 'Internal server error' });
        }
        res.json({ message: 'User updated successfully' });
      }
    );
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Pathology cases routes
app.get('/api/cases', authenticateToken, async (req, res) => {
  try {
    const cases = await db.getAllCases(req.user.id);
    res.json(cases);
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/cases/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }

    const cases = await db.searchCases(q, req.user.id);
    res.json(cases);
  } catch (error) {
    console.error('Search cases error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/cases/:id', authenticateToken, async (req, res) => {
  try {
    const caseId = req.params.id;
    const caseData = await db.getCaseById(caseId);
    
    if (!caseData) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json(caseData);
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/api/cases', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const caseData = {
      ...req.body,
      created_by: req.user.id
    };

    const newCase = await db.createCase(caseData);
    res.status(201).json(newCase);
  } catch (error) {
    console.error('Create case error:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ message: 'Case number already exists' });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
});

app.put('/api/cases/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const caseId = req.params.id;
    const caseData = req.body;

    const updatedCase = await db.updateCase(caseId, caseData);
    res.json(updatedCase);
  } catch (error) {
    console.error('Update case error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.delete('/api/cases/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const caseId = req.params.id;
    const result = await db.deleteCase(caseId);
    
    if (!result.deleted) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json({ message: 'Case deleted successfully' });
  } catch (error) {
    console.error('Delete case error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Permission routes
app.post('/api/permissions/grant', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userId, caseId, permissionType } = req.body;

    if (!userId || !permissionType) {
      return res.status(400).json({ message: 'User ID and permission type required' });
    }

    const permission = await db.grantAccess(userId, caseId, permissionType, req.user.id);
    res.status(201).json({ message: 'Access granted successfully', permission });
  } catch (error) {
    console.error('Grant permission error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.get('/api/permissions/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Only allow users to view their own permissions or admins to view any
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const permissions = await db.getUserPermissions(userId);
    res.json(permissions);
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Default admin login: admin / admin123`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  db.close();
  process.exit(0);
});
