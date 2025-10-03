const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

class Database {
  constructor() {
    this.db = new sqlite3.Database('./pathology.db', (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
      } else {
        console.log('Connected to SQLite database');
        this.initTables();
      }
    });
  }

  initTables() {
    // Users table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'viewer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Pathology cases table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS pathology_cases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_number TEXT UNIQUE NOT NULL,
        patient_name TEXT NOT NULL,
        patient_age INTEGER,
        patient_gender TEXT,
        patient_id TEXT,
        organ_system TEXT NOT NULL,
        diagnosis TEXT NOT NULL,
        external_consult_available BOOLEAN DEFAULT 0,
        case_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_by INTEGER,
        FOREIGN KEY (created_by) REFERENCES users (id)
      )
    `);

    // User permissions table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS user_permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        case_id INTEGER,
        permission_type TEXT NOT NULL,
        granted_by INTEGER,
        granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (case_id) REFERENCES pathology_cases (id),
        FOREIGN KEY (granted_by) REFERENCES users (id)
      )
    `);

    // Create default admin user
    this.createDefaultAdmin();
  }

  async createDefaultAdmin() {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    this.db.run(`
      INSERT OR IGNORE INTO users (username, email, password, role)
      VALUES ('admin', 'admin@pathology.com', ?, 'admin')
    `, [hashedPassword], function(err) {
      if (err) {
        console.error('Error creating admin user:', err.message);
      } else if (this.changes > 0) {
        console.log('Default admin user created (username: admin, password: admin123)');
      }
    });
  }

  // User methods
  createUser(username, email, password, role = 'viewer') {
    return new Promise((resolve, reject) => {
      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) return reject(err);
        
        this.db.run(
          'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
          [username, email, hashedPassword, role],
          function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, username, email, role });
          }
        );
      });
    });
  }

  getUserByUsername(username) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT * FROM users WHERE username = ?',
        [username],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  getUserById(id) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT id, username, email, role, created_at FROM users WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  getAllUsers() {
    return new Promise((resolve, reject) => {
      this.db.all(
        'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC',
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  // Case methods
  createCase(caseData) {
    return new Promise((resolve, reject) => {
      const {
        case_number, patient_name, patient_age, patient_gender, patient_id,
        organ_system, diagnosis, external_consult_available, case_notes, created_by
      } = caseData;

      this.db.run(`
        INSERT INTO pathology_cases 
        (case_number, patient_name, patient_age, patient_gender, patient_id,
         organ_system, diagnosis, external_consult_available, case_notes, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [case_number, patient_name, patient_age, patient_gender, patient_id,
          organ_system, diagnosis, external_consult_available, case_notes, created_by],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...caseData });
      });
    });
  }

  getAllCases(userId) {
    return new Promise((resolve, reject) => {
      this.db.all(`
        SELECT pc.*, u.username as created_by_name 
        FROM pathology_cases pc
        LEFT JOIN users u ON pc.created_by = u.id
        ORDER BY pc.created_at DESC
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getCaseById(id) {
    return new Promise((resolve, reject) => {
      this.db.get(`
        SELECT pc.*, u.username as created_by_name 
        FROM pathology_cases pc
        LEFT JOIN users u ON pc.created_by = u.id
        WHERE pc.id = ?
      `, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  updateCase(id, caseData) {
    return new Promise((resolve, reject) => {
      const {
        case_number, patient_name, patient_age, patient_gender, patient_id,
        organ_system, diagnosis, external_consult_available, case_notes
      } = caseData;

      this.db.run(`
        UPDATE pathology_cases 
        SET case_number = ?, patient_name = ?, patient_age = ?, patient_gender = ?, 
            patient_id = ?, organ_system = ?, diagnosis = ?, external_consult_available = ?, 
            case_notes = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [case_number, patient_name, patient_age, patient_gender, patient_id,
          organ_system, diagnosis, external_consult_available, case_notes, id],
      function(err) {
        if (err) reject(err);
        else resolve({ id, ...caseData });
      });
    });
  }

  deleteCase(id) {
    return new Promise((resolve, reject) => {
      this.db.run('DELETE FROM pathology_cases WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  }

  searchCases(query, userId) {
    return new Promise((resolve, reject) => {
      this.db.all(`
        SELECT pc.*, u.username as created_by_name 
        FROM pathology_cases pc
        LEFT JOIN users u ON pc.created_by = u.id
        WHERE pc.case_number LIKE ? OR pc.patient_name LIKE ? OR pc.diagnosis LIKE ? 
              OR pc.organ_system LIKE ?
        ORDER BY pc.created_at DESC
      `, [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Permission methods
  grantAccess(userId, caseId, permissionType, grantedBy) {
    return new Promise((resolve, reject) => {
      this.db.run(`
        INSERT OR REPLACE INTO user_permissions (user_id, case_id, permission_type, granted_by)
        VALUES (?, ?, ?, ?)
      `, [userId, caseId, permissionType, grantedBy], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });
  }

  getUserPermissions(userId) {
    return new Promise((resolve, reject) => {
      this.db.all(`
        SELECT up.*, pc.case_number, pc.patient_name
        FROM user_permissions up
        LEFT JOIN pathology_cases pc ON up.case_id = pc.id
        WHERE up.user_id = ?
      `, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  close() {
    this.db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
      }
    });
  }
}

module.exports = Database;
