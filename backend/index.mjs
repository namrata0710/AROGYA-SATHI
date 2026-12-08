import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import qrcode from 'qrcode';
import { randomInt } from 'node:crypto';
import { db, initDb, query, getOne, execute } from './db.mjs';
import { authenticateToken, requireRole, requireVerifiedNGO, requireVerifiedGovt } from './middleware/auth.mjs';
import { commonRules, validateFields, validateIdParam, validateRequestShape } from './middleware/validation.mjs';
import { supabase } from './supabaseClient.mjs';
import * as config from './config.mjs';
import { OAuth2Client } from 'google-auth-library';

const app = express();
const PORT = process.env.PORT || 5000;

const JWT_SECRET = config.JWT_SECRET;
const googleClient = new OAuth2Client();
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.');
}

app.set('trust proxy', trustProxyHops);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(validateRequestShape);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many password reset requests. Please try again later.' },
});

app.use('/api', apiLimiter);
app.param('id', validateIdParam);

// Helper: Log administrative and critical actions into audit_logs table
async function logAudit(userId, userEmail, role, action, entityType, entityId, details, req) {
  try {
    const ip = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || '127.0.0.1';
    await execute(
      'INSERT INTO audit_logs (user_id, user_email, role, action, entity_type, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId || null, userEmail || 'system', role || 'SYSTEM', action, entityType, entityId || null, details || '', String(ip)]
    );
  } catch (err) {
    console.error('Audit Log Error:', err);
  }
}

// Initialize DB schema & seed accounts
await initDb();

// -------------------------------------------------------------
// 1. AUTHENTICATION ENDPOINTS
// -------------------------------------------------------------

// User Signup (Normal Citizen or Senior Citizen)
app.post('/api/auth/signup', authLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      name: commonRules.name,
      email: commonRules.email,
      password: commonRules.password,
      confirmPassword: { type: 'string', required: true, max: 128 },
      mobile: commonRules.mobile,
      language: { type: 'string', max: 2, values: ['en', 'mr', 'hi', 'gu'] },
      locality: { type: 'string', max: 120 },
      city: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      age: { type: 'integer', min: 1, max: 120 },
      gender: { type: 'string', max: 30, values: ['Female', 'Male', 'Other'] },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { name, email, password, confirmPassword, mobile, language, locality, city, state, age, gender } = req.body;

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // Check duplicate email
    const existingEmail = await getOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existingEmail) {
      return res.status(400).json({ error: 'An account with this email address already exists. Please log in.' });
    }

    // Check duplicate mobile if provided
    if (mobile && mobile.trim().length > 0) {
      const existingMobile = await getOne('SELECT id FROM users WHERE mobile = ?', [mobile.trim()]);
      if (existingMobile) {
        return res.status(400).json({ error: 'An account with this mobile number already exists.' });
      }
    }

    const hash = await bcrypt.hash(password, 10);
    const numAge = parseInt(age, 10);
    const isSenior = !isNaN(numAge) && numAge >= 60;
    const role = isSenior ? 'SENIOR_CITIZEN' : 'USER';

    const result = await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, language, locality, city, state, age, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        name.trim(),
        email.toLowerCase().trim(),
        hash,
        mobile?.trim() || '',
        role,
        language || 'en',
        locality?.trim() || 'Mira Road',
        city?.trim() || 'Mira-Bhayandar',
        state?.trim() || 'Maharashtra',
        numAge || null,
        gender || null,
      ]
    );

    const userId = result.lastID;
    const token = jwt.sign({ id: userId, email: email.toLowerCase().trim(), role, name }, JWT_SECRET, { expiresIn: '7d' });

    await logAudit(userId, email.toLowerCase().trim(), role, 'USER_REGISTERED', 'users', userId, `Citizen registered: ${name}`, req);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: userId,
        name,
        email: email.toLowerCase().trim(),
        role,
        language: language || 'en',
        locality: locality || 'Mira Road',
        city: city || 'Mira-Bhayandar',
        state: state || 'Maharashtra',
        mobile: mobile || '',
        age: numAge || null,
        gender: gender || null,
      },
    });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ error: 'Failed to create user account.' });
  }
});

// NGO Registration Endpoint
app.post('/api/auth/ngo-register', authLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      organizationName: { type: 'string', required: true, min: 2, max: 150 },
      registrationNumber: { type: 'string', required: true, min: 2, max: 100 },
      contactPerson: { type: 'string', required: true, min: 2, max: 100 },
      email: commonRules.email,
      password: commonRules.password,
      mobile: { ...commonRules.mobile, required: true },
      address: { type: 'string', max: 250 },
      city: { type: 'string', max: 100 },
      district: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      website: { type: 'string', max: 500, url: true },
      purpose: { type: 'string', max: 2000 },
      areaOfWork: { type: 'string', max: 1000 },
      documents: { type: 'string', max: 10000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const {
      organizationName,
      registrationNumber,
      contactPerson,
      email,
      password,
      mobile,
      address,
      city,
      district,
      state,
      website,
      purpose,
      areaOfWork,
      documents,
    } = req.body;

    if (!organizationName || !registrationNumber || !contactPerson || !email || !password || !mobile) {
      return res.status(400).json({
        error: 'Organization name, registration number, contact person, email, mobile, and password are required.',
      });
    }

    const existing = await getOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const userRes = await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        organizationName.trim(),
        email.toLowerCase().trim(),
        hash,
        mobile.trim(),
        'NGO',
        address || 'Mira-Bhayandar',
        city || 'Mira-Bhayandar',
        state || 'Maharashtra',
      ]
    );

    const userId = userRes.lastID;

    await execute(
      `INSERT INTO ngos (user_id, organization_name, registration_number, contact_person, email, mobile, address, city, district, state, website, purpose, area_of_work, documents, verification_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_VERIFICATION')`,
      [
        userId,
        organizationName.trim(),
        registrationNumber.trim(),
        contactPerson.trim(),
        email.toLowerCase().trim(),
        mobile.trim(),
        address || '',
        city || 'Mira-Bhayandar',
        district || 'Thane',
        state || 'Maharashtra',
        website || '',
        purpose || '',
        areaOfWork || '',
        documents || '',
      ]
    );

    const token = jwt.sign({ id: userId, email: email.toLowerCase().trim(), role: 'NGO', name: organizationName }, JWT_SECRET, { expiresIn: '7d' });

    await logAudit(userId, email.toLowerCase().trim(), 'NGO', 'NGO_REGISTERED', 'ngos', userId, `NGO submitted registration: ${organizationName}`, req);

    res.status(201).json({
      message: 'NGO registered successfully. Account is pending administrator verification before publishing camps.',
      token,
      user: {
        id: userId,
        name: organizationName,
        email: email.toLowerCase().trim(),
        role: 'NGO',
        verificationStatus: 'PENDING_VERIFICATION',
        city: city || 'Mira-Bhayandar',
        state: state || 'Maharashtra',
      },
    });
  } catch (err) {
    console.error('NGO Register Error:', err);
    res.status(500).json({ error: 'Failed to register NGO.' });
  }
});

// Government Registration Endpoint
app.post('/api/auth/govt-register', authLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      organizationName: { type: 'string', required: true, min: 2, max: 150 },
      department: { type: 'string', required: true, min: 2, max: 150 },
      departmentType: { type: 'string', max: 100 },
      contactPerson: { type: 'string', required: true, min: 2, max: 100 },
      officialEmail: commonRules.email,
      password: commonRules.password,
      mobile: { ...commonRules.mobile, required: true },
      jurisdiction: { type: 'string', max: 200 },
      city: { type: 'string', max: 100 },
      district: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      documents: { type: 'string', max: 10000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const {
      organizationName,
      department,
      departmentType,
      contactPerson,
      officialEmail,
      password,
      mobile,
      jurisdiction,
      city,
      district,
      state,
      documents,
    } = req.body;

    if (!organizationName || !department || !contactPerson || !officialEmail || !password || !mobile) {
      return res.status(400).json({
        error: 'Department name, department category, contact person, official email, mobile, and password are required.',
      });
    }

    const existing = await getOne('SELECT id FROM users WHERE email = ?', [officialEmail.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this official email already exists.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const userRes = await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        organizationName.trim(),
        officialEmail.toLowerCase().trim(),
        hash,
        mobile.trim(),
        'GOVERNMENT',
        jurisdiction || 'Mira-Bhayandar',
        city || 'Mira-Bhayandar',
        state || 'Maharashtra',
      ]
    );

    const userId = userRes.lastID;

    await execute(
      `INSERT INTO government_orgs (user_id, organization_name, department, department_type, contact_person, official_email, mobile, jurisdiction, city, district, state, documents, verification_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_VERIFICATION')`,
      [
        userId,
        organizationName.trim(),
        department.trim(),
        departmentType || 'Public Health',
        contactPerson.trim(),
        officialEmail.toLowerCase().trim(),
        mobile.trim(),
        jurisdiction || 'Mira-Bhayandar Municipal Corporation (MBMC)',
        city || 'Mira-Bhayandar',
        district || 'Thane',
        state || 'Maharashtra',
        documents || '',
      ]
    );

    const token = jwt.sign(
      { id: userId, email: officialEmail.toLowerCase().trim(), role: 'GOVERNMENT', name: organizationName },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await logAudit(
      userId,
      officialEmail.toLowerCase().trim(),
      'GOVERNMENT',
      'GOVT_REGISTERED',
      'government_orgs',
      userId,
      `Government account requested: ${organizationName}`,
      req
    );

    res.status(201).json({
      message: 'Government department registration submitted. Pending administrator verification.',
      token,
      user: {
        id: userId,
        name: organizationName,
        email: officialEmail.toLowerCase().trim(),
        role: 'GOVERNMENT',
        verificationStatus: 'PENDING_VERIFICATION',
        jurisdiction: jurisdiction || 'Mira-Bhayandar',
      },
    });
  } catch (err) {
    console.error('Govt Register Error:', err);
    res.status(500).json({ error: 'Failed to register Government account.' });
  }
});

// Common Login Endpoint for All Roles
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      email: commonRules.email,
      password: { type: 'string', required: true, min: 1, max: 128 },
      expectedRole: { type: 'string', max: 20, values: ['USER', 'NGO', 'GOVERNMENT', 'ADMIN'] },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { email, password, expectedRole } = req.body;

    const user = await getOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ error: 'This account has been suspended by the platform administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    // Role-specific check if expectedRole passed
    if (expectedRole) {
      if (expectedRole === 'USER' && user.role !== 'USER' && user.role !== 'SENIOR_CITIZEN') {
        return res.status(403).json({ error: `This account is registered as ${user.role}. Please use the corresponding portal.` });
      }
      if (expectedRole === 'NGO' && user.role !== 'NGO') {
        return res.status(403).json({ error: 'This portal is for verified NGO accounts only.' });
      }
      if (expectedRole === 'GOVERNMENT' && user.role !== 'GOVERNMENT') {
        return res.status(403).json({ error: 'This portal is for authorized Government accounts only.' });
      }
      if (expectedRole === 'ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
      }
    }

    // Check verification status for NGO & Govt
    let verificationStatus = 'VERIFIED';
    if (user.role === 'NGO') {
      const ngo = await getOne('SELECT verification_status FROM ngos WHERE user_id = ?', [user.id]);
      if (ngo) verificationStatus = ngo.verification_status;
    } else if (user.role === 'GOVERNMENT') {
      const gov = await getOne('SELECT verification_status FROM government_orgs WHERE user_id = ?', [user.id]);
      if (gov) verificationStatus = gov.verification_status;
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    await logAudit(user.id, user.email, user.role, 'USER_LOGIN', 'users', user.id, `Logged in successfully via ${user.role} role`, req);

    res.json({
      message: 'Logged in successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        language: user.language || 'en',
        locality: user.locality || 'Mira Road',
        city: user.city || 'Mira-Bhayandar',
        state: user.state || 'Maharashtra',
        mobile: user.mobile || '',
        age: user.age,
        gender: user.gender,
        verificationStatus,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Google Sign-In Endpoint
app.post('/api/auth/google', authLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      credential: { type: 'string', required: true, min: 20, max: 8192 },
    });
    if (validationError) return res.status(400).json({ error: validationError });
    if (!config.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ error: 'Google Sign-In is not configured.' });
    }

    const { credential } = req.body; // Google ID token

    // Verify token with Google
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: config.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({ error: 'Google account email is not verified.' });
    }
    const email = payload.email;
    const name = payload.name || '';

    // Find existing user or create a new one
    let user = await getOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      await execute(
        'INSERT INTO users (name, email, role, language, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, 'USER', 'en', '', '', '']
      );
      user = await getOne('SELECT * FROM users WHERE email = ?', [email]);
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    await logAudit(user.id, user.email, user.role, 'USER_LOGIN_GOOGLE', 'users', user.id, 'Logged in via Google Sign-In', req);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('Google Sign-In Error:', err);
    res.status(500).json({ error: 'Google Sign-In failed.' });
  }
});

// Forgot Password Request
app.post('/api/auth/forgot-password', authLimiter, passwordResetLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, { email: commonRules.email });
    if (validationError) return res.status(400).json({ error: validationError });
    if (process.env.NODE_ENV !== 'development' || process.env.DEV_EXPOSE_RESET_CODE !== 'true') {
      return res.status(503).json({ error: 'Password reset is unavailable until email delivery is configured.' });
    }

    const { email } = req.body;

    const user = await getOne('SELECT id, name, email FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.json({ message: 'If an account exists with this email, password reset instructions will be sent.' });
    }

    const resetToken = randomInt(0, 36 ** 8).toString(36).padStart(8, '0').toUpperCase();
    const expiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

    await execute('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?', [resetToken, expiry, user.id]);

    await logAudit(user.id, user.email, 'USER', 'PASSWORD_RESET_REQUESTED', 'users', user.id, 'Reset code generated', req);

    res.json({
      message: 'If an account exists with this email, password reset instructions are available.',
      resetCode: resetToken,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process forgot password request.' });
  }
});

// Reset Password
app.post('/api/auth/reset-password', authLimiter, passwordResetLimiter, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      email: commonRules.email,
      resetCode: { type: 'string', required: true, min: 8, max: 8, pattern: /^[A-Z0-9]{8}$/i },
      newPassword: commonRules.password,
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { email, resetCode, newPassword } = req.body;

    const user = await getOne('SELECT id, reset_token, reset_token_expiry FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    const resetExpiry = Date.parse(user?.reset_token_expiry);
    if (!user || user.reset_token !== resetCode.trim().toUpperCase() || !Number.isFinite(resetExpiry) || resetExpiry <= Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired reset code.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await execute('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?', [hash, user.id]);

    await logAudit(user.id, email.toLowerCase().trim(), 'USER', 'PASSWORD_RESET_SUCCESS', 'users', user.id, 'Password updated successfully', req);

    res.json({ message: 'Password has been reset successfully. You can now log in with your new password.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// Get Current User Profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await getOne(
      'SELECT id, name, email, mobile, role, language, locality, city, state, age, gender, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: 'User not found.' });

    let verificationStatus = 'VERIFIED';
    let organizationDetails = null;

    if (user.role === 'NGO') {
      const ngo = await getOne('SELECT * FROM ngos WHERE user_id = ?', [user.id]);
      if (ngo) {
        verificationStatus = ngo.verification_status;
        organizationDetails = ngo;
      }
    } else if (user.role === 'GOVERNMENT') {
      const gov = await getOne('SELECT * FROM government_orgs WHERE user_id = ?', [user.id]);
      if (gov) {
        verificationStatus = gov.verification_status;
        organizationDetails = gov;
      }
    }

    res.json({ ...user, verificationStatus, organizationDetails });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// Update Profile
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      name: { type: 'string', required: true, min: 2, max: 100 },
      mobile: commonRules.mobile,
      language: { type: 'string', max: 2, values: ['en', 'mr', 'hi', 'gu'] },
      locality: { type: 'string', max: 120 },
      city: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      age: { type: 'integer', min: 1, max: 120 },
      gender: { type: 'string', max: 30, values: ['Female', 'Male', 'Other'] },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { name, mobile, language, locality, city, state, age, gender } = req.body;
    await execute(
      'UPDATE users SET name = ?, mobile = ?, language = ?, locality = ?, city = ?, state = ?, age = ?, gender = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        name?.trim(),
        mobile?.trim(),
        language || 'en',
        locality?.trim(),
        city?.trim() || 'Mira-Bhayandar',
        state?.trim() || 'Maharashtra',
        parseInt(age, 10) || null,
        gender || null,
        req.user.id,
      ]
    );

    const updated = await getOne(
      'SELECT id, name, email, mobile, role, language, locality, city, state, age, gender FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ message: 'Profile updated successfully.', user: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// -------------------------------------------------------------
// 2. CENTRAL EVENTS / HEALTH CAMPS ENDPOINTS
// -------------------------------------------------------------

// List Public Published Events (Supports full search, locality, city, district, state, category, service)
app.get('/api/events', async (req, res) => {
  try {
    const { search, locality, city, district, state, category, service } = req.query;

    let sql = `
      SELECT e.*, 
             u.name as organizer_name,
             u.email as organizer_email,
             n.organization_name as ngo_name,
             g.organization_name as govt_name
      FROM events e 
      LEFT JOIN users u ON e.organizer_id = u.id 
      LEFT JOIN ngos n ON e.organizer_id = n.user_id
      LEFT JOIN government_orgs g ON e.organizer_id = g.user_id
      WHERE e.status = 'PUBLISHED'
    `;
    const params = [];

    // Search query
    if (search && search.trim().length > 0) {
      const s = `%${search.trim()}%`;
      sql += ` AND (
        e.title LIKE ? OR 
        e.description LIKE ? OR 
        e.venue LIKE ? OR 
        e.locality LIKE ? OR 
        e.city LIKE ? OR 
        e.services LIKE ? OR 
        u.name LIKE ? OR 
        e.title_mr LIKE ? OR 
        e.title_hi LIKE ? OR 
        e.title_gu LIKE ?
      )`;
      params.push(s, s, s, s, s, s, s, s, s, s);
    }

    // Locality filter
    if (locality && locality !== 'all') {
      sql += ' AND (e.locality LIKE ? OR e.venue LIKE ?)';
      params.push(`%${locality}%`, `%${locality}%`);
    }

    // City filter
    if (city && city !== 'all') {
      sql += ' AND e.city LIKE ?';
      params.push(`%${city}%`);
    }

    // District filter
    if (district && district !== 'all') {
      sql += ' AND e.district LIKE ?';
      params.push(`%${district}%`);
    }

    // State filter
    if (state && state !== 'all') {
      sql += ' AND e.state LIKE ?';
      params.push(`%${state}%`);
    }

    // Category filter
    if (category && category !== 'all') {
      sql += ' AND e.category = ?';
      params.push(category);
    }

    // Service filter
    if (service && service !== 'all') {
      sql += ' AND e.services LIKE ?';
      params.push(`%${service}%`);
    }

    sql += ' ORDER BY e.date ASC, e.start_time ASC';
    const events = await query(sql, params);

    res.json(events);
  } catch (err) {
    console.error('Fetch Events Error:', err);
    res.status(500).json({ error: 'Failed to fetch healthcare camps.' });
  }
});

// Get Single Camp Details
app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await getOne(
      `SELECT e.*, 
              u.name as organizer_name, 
              u.email as organizer_email, 
              u.mobile as organizer_phone,
              n.organization_name as ngo_name,
              g.organization_name as govt_name
       FROM events e 
       LEFT JOIN users u ON e.organizer_id = u.id 
       LEFT JOIN ngos n ON e.organizer_id = n.user_id
       LEFT JOIN government_orgs g ON e.organizer_id = g.user_id
       WHERE e.id = ?`,
      [req.params.id]
    );

    if (!event) return res.status(404).json({ error: 'Healthcare camp not found.' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch camp details.' });
  }
});

// Get My Organization's Camps (NGO, Govt, or Admin)
app.get('/api/events-organizer/my', authenticateToken, async (req, res) => {
  try {
    let sql;
    let params;

    if (req.user.role === 'ADMIN') {
      sql = `SELECT e.*, u.name as organizer_name FROM events e LEFT JOIN users u ON e.organizer_id = u.id ORDER BY e.created_at DESC`;
      params = [];
    } else {
      sql = `SELECT * FROM events WHERE organizer_id = ? ORDER BY created_at DESC`;
      params = [req.user.id];
    }

    const events = await query(sql, params);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch organization camps.' });
  }
});

// Create Healthcare Camp Listing (NGO, Govt, Admin)
app.post('/api/events', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const eventRules = {
      title: { type: 'string', required: true, min: 3, max: 150 },
      description: { type: 'string', required: true, min: 3, max: 5000 },
      category: { type: 'string', max: 80 },
      date: { type: 'string', required: true, pattern: /^\d{4}-\d{2}-\d{2}$/ },
      startTime: { type: 'string', max: 30 },
      endTime: { type: 'string', max: 30 },
      venue: { type: 'string', required: true, min: 2, max: 250 },
      locality: { type: 'string', max: 120 },
      city: { type: 'string', max: 100 },
      district: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      services: { type: 'string', max: 2000 },
      eligibility: { type: 'string', max: 500 },
      registrationDeadline: { type: 'string', max: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ },
      contactPhone: commonRules.mobile,
      contactEmail: { type: 'string', max: 254, email: true },
      bannerUrl: { type: 'string', max: 1000, url: true },
      capacity: { type: 'integer', min: 1, max: 50000 },
      isDraft: { type: 'boolean' },
      originalLang: { type: 'string', max: 2, values: ['en', 'mr', 'hi', 'gu'] },
      titleMr: { type: 'string', max: 150 },
      titleHi: { type: 'string', max: 150 },
      titleGu: { type: 'string', max: 150 },
      descMr: { type: 'string', max: 5000 },
      descHi: { type: 'string', max: 5000 },
      descGu: { type: 'string', max: 5000 },
      servicesMr: { type: 'string', max: 2000 },
      servicesHi: { type: 'string', max: 2000 },
      servicesGu: { type: 'string', max: 2000 },
    };
    const validationError = validateFields(req.body, eventRules);
    if (validationError) return res.status(400).json({ error: validationError });

    const {
      title,
      description,
      category,
      date,
      startTime,
      endTime,
      venue,
      locality,
      city,
      district,
      state,
      services,
      eligibility,
      registrationDeadline,
      contactPhone,
      contactEmail,
      bannerUrl,
      capacity,
      isDraft,
      originalLang,
      titleMr,
      titleHi,
      titleGu,
      descMr,
      descHi,
      descGu,
      servicesMr,
      servicesHi,
      servicesGu,
    } = req.body;

    if (!title || !description || !date || !venue) {
      return res.status(400).json({ error: 'Camp title, description, date, and venue are mandatory.' });
    }

    // Determine status:
    // Admin creates -> PUBLISHED
    // Draft -> DRAFT
    // Normal NGO/Govt submit -> PENDING_APPROVAL
    let status = 'PENDING_APPROVAL';
    if (req.user.role === 'ADMIN') {
      status = 'PUBLISHED';
    } else if (isDraft) {
      status = 'DRAFT';
    }

    const result = await execute(
      `INSERT INTO events (
        title, description, category, organizer_id, organizer_type, date, start_time, end_time, venue,
        locality, city, district, state, services, eligibility, registration_deadline, contact_phone,
        contact_email, banner_url, capacity, status, original_lang,
        title_mr, title_hi, title_gu, desc_mr, desc_hi, desc_gu,
        services_mr, services_hi, services_gu
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description.trim(),
        category || 'general',
        req.user.id,
        req.user.role,
        date,
        startTime || '09:00 AM',
        endTime || '02:00 PM',
        venue.trim(),
        locality?.trim() || 'Mira Road',
        city?.trim() || 'Mira-Bhayandar',
        district?.trim() || 'Thane',
        state?.trim() || 'Maharashtra',
        services?.trim() || 'General Health Screening, Blood Pressure, Blood Sugar',
        eligibility?.trim() || 'All residents welcome',
        registrationDeadline || date,
        contactPhone || '',
        contactEmail || req.user.email,
        bannerUrl || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
        parseInt(capacity, 10) || 50,
        status,
        originalLang || 'en',
        titleMr || null,
        titleHi || null,
        titleGu || null,
        descMr || null,
        descHi || null,
        descGu || null,
        servicesMr || null,
        servicesHi || null,
        servicesGu || null,
      ]
    );

    const eventId = result.lastID;

    await logAudit(
      req.user.id,
      req.user.email,
      req.user.role,
      'CAMP_CREATED',
      'events',
      eventId,
      `Camp "${title}" created with status: ${status}`,
      req
    );

    res.status(201).json({
      message:
        status === 'PUBLISHED'
          ? 'Healthcare camp created and published to the website!'
          : status === 'DRAFT'
          ? 'Camp saved as draft in your dashboard.'
          : 'Camp submitted successfully for administrator approval.',
      eventId,
      status,
    });
  } catch (err) {
    console.error('Create Event Error:', err);
    res.status(500).json({ error: 'Failed to create healthcare camp.' });
  }
});

// Edit / Update / Reschedule Healthcare Camp
app.put('/api/events/:id', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      title: { type: 'string', min: 3, max: 150 },
      description: { type: 'string', min: 3, max: 5000 },
      category: { type: 'string', max: 80 },
      date: { type: 'string', max: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ },
      startTime: { type: 'string', max: 30 },
      endTime: { type: 'string', max: 30 },
      venue: { type: 'string', min: 2, max: 250 },
      locality: { type: 'string', max: 120 },
      city: { type: 'string', max: 100 },
      district: { type: 'string', max: 100 },
      state: { type: 'string', max: 100 },
      services: { type: 'string', max: 2000 },
      eligibility: { type: 'string', max: 500 },
      registrationDeadline: { type: 'string', max: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ },
      contactPhone: commonRules.mobile,
      contactEmail: { type: 'string', max: 254, email: true },
      bannerUrl: { type: 'string', max: 1000, url: true },
      capacity: { type: 'integer', min: 1, max: 50000 },
      submitForApproval: { type: 'boolean' },
      titleMr: { type: 'string', max: 150 },
      titleHi: { type: 'string', max: 150 },
      titleGu: { type: 'string', max: 150 },
      descMr: { type: 'string', max: 5000 },
      descHi: { type: 'string', max: 5000 },
      descGu: { type: 'string', max: 5000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const event = await getOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!event) return res.status(404).json({ error: 'Camp not found.' });

    // Ensure only organizer or admin can edit
    if (req.user.role !== 'ADMIN' && event.organizer_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to edit this camp.' });
    }

    const {
      title,
      description,
      category,
      date,
      startTime,
      endTime,
      venue,
      locality,
      city,
      district,
      state,
      services,
      eligibility,
      registrationDeadline,
      contactPhone,
      contactEmail,
      bannerUrl,
      capacity,
      submitForApproval,
      titleMr,
      titleHi,
      titleGu,
      descMr,
      descHi,
      descGu,
    } = req.body;

    // Check if status should update
    let nextStatus = event.status;
    if (submitForApproval && (event.status === 'DRAFT' || event.status === 'REJECTED')) {
      nextStatus = 'PENDING_APPROVAL';
    }

    await execute(
      `UPDATE events SET 
        title = ?, description = ?, category = ?, date = ?, start_time = ?, end_time = ?, venue = ?,
        locality = ?, city = ?, district = ?, state = ?, services = ?, eligibility = ?,
        registration_deadline = ?, contact_phone = ?, contact_email = ?, banner_url = ?,
        capacity = ?, status = ?, title_mr = ?, title_hi = ?, title_gu = ?,
        desc_mr = ?, desc_hi = ?, desc_gu = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title || event.title,
        description || event.description,
        category || event.category,
        date || event.date,
        startTime || event.start_time,
        endTime || event.end_time,
        venue || event.venue,
        locality || event.locality,
        city || event.city,
        district || event.district,
        state || event.state,
        services || event.services,
        eligibility || event.eligibility,
        registrationDeadline || event.registration_deadline,
        contactPhone || event.contact_phone,
        contactEmail || event.contact_email,
        bannerUrl || event.banner_url,
        parseInt(capacity, 10) || event.capacity,
        nextStatus,
        titleMr !== undefined ? titleMr : event.title_mr,
        titleHi !== undefined ? titleHi : event.title_hi,
        titleGu !== undefined ? titleGu : event.title_gu,
        descMr !== undefined ? descMr : event.desc_mr,
        descHi !== undefined ? descHi : event.desc_hi,
        descGu !== undefined ? descGu : event.desc_gu,
        req.params.id,
      ]
    );

    // If date or venue changed, notify registered users!
    const isRescheduled = date && date !== event.date;
    const isVenueChanged = venue && venue !== event.venue;

    if (isRescheduled || isVenueChanged) {
      const attendees = await query('SELECT user_id FROM registrations WHERE event_id = ? AND status != "CANCELLED"', [req.params.id]);
      const updateMsg = isRescheduled
        ? `"${title || event.title}" has been rescheduled to ${date} (${startTime || event.start_time}).`
        : `"${title || event.title}" venue has been updated to ${venue}.`;

      for (const att of attendees) {
        await execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [att.user_id, 'Camp Schedule Update', updateMsg, 'camp']
        );
      }
    }

    await logAudit(
      req.user.id,
      req.user.email,
      req.user.role,
      'CAMP_UPDATED',
      'events',
      event.id,
      `Camp updated: ${title || event.title}. Status: ${nextStatus}`,
      req
    );

    res.json({ message: 'Healthcare camp updated successfully.', status: nextStatus });
  } catch (err) {
    console.error('Update Event Error:', err);
    res.status(500).json({ error: 'Failed to update camp details.' });
  }
});

// Cancel Healthcare Camp
app.post('/api/events/:id/cancel', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const event = await getOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!event) return res.status(404).json({ error: 'Camp not found.' });

    if (req.user.role !== 'ADMIN' && event.organizer_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to cancel this camp.' });
    }

    await execute('UPDATE events SET status = "CANCELLED", updated_at = CURRENT_TIMESTAMP WHERE id = ?', [req.params.id]);

    // Notify registered participants
    const attendees = await query('SELECT user_id FROM registrations WHERE event_id = ? AND status != "CANCELLED"', [req.params.id]);
    for (const att of attendees) {
      await execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [att.user_id, 'Camp Cancelled', `The healthcare camp "${event.title}" scheduled for ${event.date} has been cancelled by the organizers.`, 'camp']
      );
    }

    await logAudit(req.user.id, req.user.email, req.user.role, 'CAMP_CANCELLED', 'events', event.id, `Camp cancelled: ${event.title}`, req);

    res.json({ message: 'Healthcare camp has been cancelled and registered attendees have been notified.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel healthcare camp.' });
  }
});

// Get Camp Registrations & Attendance (for organizer or admin)
app.get('/api/events/:id/registrations', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const event = await getOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!event) return res.status(404).json({ error: 'Camp not found.' });

    if (req.user.role !== 'ADMIN' && event.organizer_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const registrations = await query(
      `SELECT r.*, 
              u.name as user_name, 
              u.email as user_email, 
              u.mobile as user_mobile, 
              u.age as user_age, 
              u.gender as user_gender,
              a.checked_in,
              a.checked_in_at
       FROM registrations r
       JOIN users u ON r.user_id = u.id
       LEFT JOIN attendance a ON r.id = a.registration_id
       WHERE r.event_id = ?
       ORDER BY r.created_at ASC`,
      [req.params.id]
    );

    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch camp registrations.' });
  }
});

// Export Camps or Registrations as CSV (Government & Admin)
app.get('/api/events-export/csv', authenticateToken, requireRole('GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const { eventId } = req.query;

    if (eventId) {
      // Export Attendees for specific camp
      const event = await getOne('SELECT title, date, venue FROM events WHERE id = ?', [eventId]);
      const list = await query(
        `SELECT r.registration_code, u.name, u.email, u.mobile, u.age, u.gender, r.status, 
                CASE WHEN a.checked_in = 1 THEN 'Attended' ELSE 'Not Attended' END as attendance_status,
                a.checked_in_at, r.created_at
         FROM registrations r
         JOIN users u ON r.user_id = u.id
         LEFT JOIN attendance a ON r.id = a.registration_id
         WHERE r.event_id = ?`,
        [eventId]
      );

      const header = 'Registration Code,Name,Email,Mobile,Age,Gender,Booking Status,Attendance,Checked In At,Registered At\n';
      const rows = list
        .map(
          (i) =>
            `"${i.registration_code}","${i.name}","${i.email}","${i.mobile || ''}","${i.age || ''}","${i.gender || ''}","${i.status}","${i.attendance_status}","${i.checked_in_at || ''}","${i.created_at}"`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="attendees_camp_${eventId}.csv"`);
      return res.send(header + rows);
    }

    // Export all camps
    const camps = await query(
      `SELECT e.id, e.title, e.category, e.organizer_type, e.date, e.start_time, e.end_time, e.venue, e.locality, e.city, e.district, e.capacity, e.registered_count, e.status, u.name as organizer
       FROM events e
       LEFT JOIN users u ON e.organizer_id = u.id
       ORDER BY e.date ASC`
    );

    const header = 'Camp ID,Title,Category,Organizer Type,Date,Start Time,End Time,Venue,Locality,City,District,Capacity,Registered,Status,Organizer Name\n';
    const rows = camps
      .map(
        (c) =>
          `"${c.id}","${c.title.replace(/"/g, '""')}","${c.category}","${c.organizer_type}","${c.date}","${c.start_time}","${c.end_time}","${c.venue.replace(/"/g, '""')}","${c.locality}","${c.city}","${c.district}","${c.capacity}","${c.registered_count}","${c.status}","${c.organizer || ''}"`
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="arogya_sathi_camps_export.csv"');
    res.send(header + rows);
  } catch (err) {
    console.error('Export CSV Error:', err);
    res.status(500).json({ error: 'Failed to export CSV report.' });
  }
});

// -------------------------------------------------------------
// 3. CITIZEN REGISTRATIONS & WAITLIST
// -------------------------------------------------------------

// Register / Book Spot for a Camp
app.post('/api/registrations', authenticateToken, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      eventId: { type: 'integer', required: true, min: 1 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { eventId } = req.body;

    const event = await getOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!event) return res.status(404).json({ error: 'Healthcare camp not found.' });

    if (event.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'Registration is closed because this camp is not actively published.' });
    }

    // Check existing registration
    const existing = await getOne('SELECT id, status, registration_code FROM registrations WHERE user_id = ? AND event_id = ? AND status != "CANCELLED"', [
      req.user.id,
      eventId,
    ]);

    if (existing) {
      return res.status(400).json({
        error: `You are already registered for this camp (Code: ${existing.registration_code}, Status: ${existing.status}).`,
      });
    }

    const isFull = event.registered_count >= event.capacity;
    const regStatus = isFull ? 'WAITLISTED' : 'CONFIRMED';

    const randomCode = `AS-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const qrData = JSON.stringify({ code: randomCode, eventId, userId: req.user.id });

    const result = await execute(
      'INSERT INTO registrations (registration_code, user_id, event_id, status, qr_token) VALUES (?, ?, ?, ?, ?)',
      [randomCode, req.user.id, eventId, regStatus, qrData]
    );

    if (regStatus === 'CONFIRMED') {
      await execute('UPDATE events SET registered_count = registered_count + 1 WHERE id = ?', [eventId]);
    }

    // Generate QR Data URL
    const qrDataUrl = await qrcode.toDataURL(randomCode);

    // Create Notification
    await execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        req.user.id,
        regStatus === 'CONFIRMED' ? 'Camp Booking Confirmed' : 'Added to Camp Waitlist',
        `Your place for "${event.title}" on ${event.date} is ${regStatus}. Registration Code: ${randomCode}`,
        'camp',
      ]
    );

    await logAudit(
      req.user.id,
      req.user.email,
      req.user.role,
      'CAMP_REGISTRATION',
      'registrations',
      result.lastID,
      `User registered for camp ${event.title}: ${regStatus}`,
      req
    );

    res.status(201).json({
      message: regStatus === 'CONFIRMED' ? 'Registration confirmed successfully!' : 'Camp is currently at maximum capacity. You have been placed on the priority waitlist.',
      registrationCode: randomCode,
      status: regStatus,
      qrDataUrl,
      eventTitle: event.title,
      eventDate: event.date,
      venue: event.venue,
    });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: 'Failed to process camp registration.' });
  }
});

// Get User's Registered Camps
app.get('/api/registrations/my', authenticateToken, async (req, res) => {
  try {
    const list = await query(
      `SELECT r.*, 
              e.title as event_title, 
              e.description as event_description,
              e.date as event_date, 
              e.start_time, 
              e.end_time, 
              e.venue, 
              e.locality, 
              e.city,
              e.category, 
              e.services,
              e.contact_phone,
              u.name as organizer_name
       FROM registrations r 
       JOIN events e ON r.event_id = e.id 
       LEFT JOIN users u ON e.organizer_id = u.id
       WHERE r.user_id = ? 
       ORDER BY e.date ASC, r.created_at DESC`,
      [req.user.id]
    );

    // Enriched with QR Data URL
    const enriched = await Promise.all(
      list.map(async (item) => {
        const qrDataUrl = await qrcode.toDataURL(item.registration_code);
        return { ...item, qrDataUrl };
      })
    );

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch registered camps.' });
  }
});

// Cancel Registration & Automatic Waitlist Promotion
app.post('/api/registrations/cancel', authenticateToken, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      registrationCode: { type: 'string', required: true, min: 4, max: 64, pattern: /^[A-Za-z0-9-]+$/ },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { registrationCode } = req.body;

    const reg = await getOne('SELECT * FROM registrations WHERE registration_code = ? AND user_id = ?', [registrationCode, req.user.id]);
    if (!reg) return res.status(404).json({ error: 'Registration record not found.' });

    if (reg.status === 'CANCELLED') {
      return res.status(400).json({ error: 'Registration is already cancelled.' });
    }

    await execute('UPDATE registrations SET status = "CANCELLED", cancelled_at = CURRENT_TIMESTAMP WHERE id = ?', [reg.id]);

    if (reg.status === 'CONFIRMED') {
      await execute('UPDATE events SET registered_count = MAX(0, registered_count - 1) WHERE id = ?', [reg.event_id]);

      // Promote next waitlisted user
      const nextWaitlisted = await getOne(
        'SELECT * FROM registrations WHERE event_id = ? AND status = "WAITLISTED" ORDER BY created_at ASC LIMIT 1',
        [reg.event_id]
      );

      if (nextWaitlisted) {
        await execute('UPDATE registrations SET status = "CONFIRMED" WHERE id = ?', [nextWaitlisted.id]);
        await execute('UPDATE events SET registered_count = registered_count + 1 WHERE id = ?', [reg.event_id]);

        const event = await getOne('SELECT title, date FROM events WHERE id = ?', [reg.event_id]);
        await execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [
            nextWaitlisted.user_id,
            '🎉 Waitlist Spot Confirmed!',
            `A spot opened up for "${event?.title || 'Health Camp'}". Your registration code ${nextWaitlisted.registration_code} is now CONFIRMED.`,
            'camp',
          ]
        );
      }
    }

    await logAudit(req.user.id, req.user.email, req.user.role, 'REGISTRATION_CANCELLED', 'registrations', reg.id, `Cancelled code: ${registrationCode}`, req);

    res.json({ message: 'Registration cancelled successfully.' });
  } catch (err) {
    console.error('Cancel Registration Error:', err);
    res.status(500).json({ error: 'Failed to cancel registration.' });
  }
});

// -------------------------------------------------------------
// 4. ATTENDANCE SCANNER & VERIFICATION
// -------------------------------------------------------------

app.post('/api/attendance/checkin', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      registrationCode: { type: 'string', required: true, min: 4, max: 64, pattern: /^[A-Za-z0-9-]+$/ },
      eventId: { type: 'integer', min: 1 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { registrationCode, eventId } = req.body;

    if (!registrationCode) {
      return res.status(400).json({ error: 'Registration code is required.' });
    }

    const reg = await getOne('SELECT * FROM registrations WHERE registration_code = ?', [registrationCode.trim()]);
    if (!reg) {
      return res.status(404).json({ error: 'Invalid QR code or registration code. Participant not found.' });
    }

    if (eventId && reg.event_id !== parseInt(eventId, 10)) {
      return res.status(400).json({ error: 'This registration code belongs to a different healthcare camp.' });
    }

    if (reg.status !== 'CONFIRMED') {
      return res.status(400).json({ error: `Registration is not confirmed (Current Status: ${reg.status}).` });
    }

    // Check duplicate check-in
    const existingCheckin = await getOne('SELECT * FROM attendance WHERE registration_id = ?', [reg.id]);
    if (existingCheckin) {
      return res.status(400).json({ error: `Participant already checked in at ${existingCheckin.checked_in_at}.` });
    }

    await execute(
      'INSERT INTO attendance (registration_id, event_id, checked_in, checked_in_by) VALUES (?, ?, 1, ?)',
      [reg.id, reg.event_id, req.user.id]
    );

    const user = await getOne('SELECT name, mobile, age, gender FROM users WHERE id = ?', [reg.user_id]);
    const event = await getOne('SELECT title FROM events WHERE id = ?', [reg.event_id]);

    await logAudit(req.user.id, req.user.email, req.user.role, 'ATTENDANCE_CHECKIN', 'attendance', reg.id, `Checked in ${user?.name} (${reg.registration_code})`, req);

    res.json({
      message: 'Attendance recorded successfully!',
      attendeeName: user?.name || 'Registered Participant',
      phone: user?.mobile || '',
      age: user?.age || '',
      gender: user?.gender || '',
      eventTitle: event?.title || 'Health Camp',
      registrationCode: reg.registration_code,
      checkedInAt: new Date().toLocaleTimeString(),
    });
  } catch (err) {
    console.error('Checkin Error:', err);
    res.status(500).json({ error: 'Failed to process attendance check-in.' });
  }
});

// -------------------------------------------------------------
// 5. NOTIFICATIONS ENDPOINTS
// -------------------------------------------------------------

app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const list = await query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [req.user.id]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
});

app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    await execute('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification.' });
  }
});

app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await execute('UPDATE notifications SET read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications read.' });
  }
});

// -------------------------------------------------------------
// 6. HEALTH ALERTS
// -------------------------------------------------------------

app.get('/api/alerts', async (req, res) => {
  try {
    const alerts = await query('SELECT * FROM health_alerts ORDER BY created_at DESC');
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch health alerts.' });
  }
});

app.post('/api/alerts', authenticateToken, requireRole('GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      title: { type: 'string', required: true, min: 3, max: 200 },
      description: { type: 'string', required: true, min: 3, max: 5000 },
      prevention: { type: 'string', max: 3000 },
      category: { type: 'string', max: 80 },
      severity: { type: 'string', max: 20, values: ['LOW', 'MODERATE', 'HIGH', 'URGENT'] },
      locality: { type: 'string', max: 120 },
      source: { type: 'string', max: 200 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { title, description, prevention, category, severity, locality, source } = req.body;
    const vStatus = req.user.role === 'GOVERNMENT' ? 'VERIFIED_GOVT' : 'ADMIN_VERIFIED';

    await execute(
      'INSERT INTO health_alerts (title, description, prevention, category, severity, locality, source, verification_status, verified_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        title,
        description,
        prevention,
        category || 'public_health',
        severity || 'MODERATE',
        locality || 'Mira-Bhayandar',
        source || req.user.name,
        vStatus,
        req.user.name,
      ]
    );

    await logAudit(req.user.id, req.user.email, req.user.role, 'ALERT_PUBLISHED', 'health_alerts', null, `Alert published: ${title}`, req);

    res.status(201).json({ message: 'Health advisory created successfully.', verificationStatus: vStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create health alert.' });
  }
});

// -------------------------------------------------------------
// 7. ADMIN DASHBOARD & MODERATION
// -------------------------------------------------------------

// Admin Overview Statistics
app.get('/api/admin/overview', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const totalUsers = await getOne('SELECT COUNT(*) as count FROM users');
    const normalUsers = await getOne('SELECT COUNT(*) as count FROM users WHERE role IN ("USER", "SENIOR_CITIZEN")');
    const totalNGOs = await getOne('SELECT COUNT(*) as count FROM ngos');
    const verifiedNGOs = await getOne('SELECT COUNT(*) as count FROM ngos WHERE verification_status = "VERIFIED"');
    const pendingNGOs = await getOne('SELECT COUNT(*) as count FROM ngos WHERE verification_status = "PENDING_VERIFICATION"');
    const totalGovt = await getOne('SELECT COUNT(*) as count FROM government_orgs');
    const verifiedGovt = await getOne('SELECT COUNT(*) as count FROM government_orgs WHERE verification_status = "VERIFIED"');
    const pendingGovt = await getOne('SELECT COUNT(*) as count FROM government_orgs WHERE verification_status = "PENDING_VERIFICATION"');

    const totalCamps = await getOne('SELECT COUNT(*) as count FROM events');
    const publishedCamps = await getOne('SELECT COUNT(*) as count FROM events WHERE status = "PUBLISHED"');
    const pendingCamps = await getOne('SELECT COUNT(*) as count FROM events WHERE status = "PENDING_APPROVAL"');
    const totalRegistrations = await getOne('SELECT COUNT(*) as count FROM registrations');
    const totalAttendance = await getOne('SELECT COUNT(*) as count FROM attendance');

    res.json({
      totalUsers: totalUsers.count,
      normalUsers: normalUsers.count,
      totalNGOs: totalNGOs.count,
      verifiedNGOs: verifiedNGOs.count,
      pendingNGOs: pendingNGOs.count,
      totalGovt: totalGovt.count,
      verifiedGovt: verifiedGovt.count,
      pendingGovt: pendingGovt.count,
      totalCamps: totalCamps.count,
      publishedCamps: publishedCamps.count,
      pendingCamps: pendingCamps.count,
      totalRegistrations: totalRegistrations.count,
      totalAttendance: totalAttendance.count,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load administrator statistics.' });
  }
});

// List Users for Admin
app.get('/api/admin/users', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { role, search } = req.query;
    let sql = 'SELECT id, name, email, mobile, role, locality, city, state, age, gender, status, created_at FROM users WHERE 1=1';
    const params = [];

    if (role && role !== 'all') {
      sql += ' AND role = ?';
      params.push(role);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR mobile LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_at DESC';
    const users = await query(sql, params);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user accounts.' });
  }
});

// Admin Suspend / Reactivate User
app.put('/api/admin/users/:id/status', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      status: { type: 'string', required: true, values: ['ACTIVE', 'SUSPENDED'] },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { status } = req.body; // ACTIVE | SUSPENDED
    await execute('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, req.params.id]);
    await logAudit(req.user.id, req.user.email, 'ADMIN', 'USER_STATUS_CHANGE', 'users', req.params.id, `User status updated to ${status}`, req);
    res.json({ message: `User account is now ${status}.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user status.' });
  }
});

// List NGOs for Admin
app.get('/api/admin/ngos', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const ngos = await query(
      `SELECT n.*, u.status as account_status, u.created_at as registered_on 
       FROM ngos n 
       JOIN users u ON n.user_id = u.id 
       ORDER BY n.created_at DESC`
    );
    res.json(ngos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch NGOs list.' });
  }
});

// Admin Verify / Suspend / Reject NGO
app.post('/api/admin/ngos/:id/verify', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      status: {
        type: 'string',
        required: true,
        values: ['VERIFIED', 'REJECTED', 'SUSPENDED', 'PENDING_VERIFICATION'],
      },
      notes: { type: 'string', max: 1000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { status, notes } = req.body; // VERIFIED | REJECTED | SUSPENDED | PENDING_VERIFICATION
    const ngo = await getOne('SELECT * FROM ngos WHERE id = ?', [req.params.id]);
    if (!ngo) return res.status(404).json({ error: 'NGO not found.' });

    await execute('UPDATE ngos SET verification_status = ?, verification_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      status,
      notes || '',
      req.params.id,
    ]);

    // Send notification to NGO user
    await execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        ngo.user_id,
        `NGO Verification: ${status}`,
        status === 'VERIFIED'
          ? 'Congratulations! Your NGO has been verified. You can now create and publish healthcare camps.'
          : `Your NGO verification status is ${status}. Notes: ${notes || 'Contact support for details.'}`,
        'general',
      ]
    );

    await logAudit(
      req.user.id,
      req.user.email,
      'ADMIN',
      'NGO_VERIFICATION_UPDATE',
      'ngos',
      ngo.id,
      `NGO "${ngo.organization_name}" updated to ${status}`,
      req
    );

    res.json({ message: `NGO status updated to ${status}.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update NGO verification status.' });
  }
});

// List Government Orgs for Admin
app.get('/api/admin/govts', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const govts = await query(
      `SELECT g.*, u.status as account_status, u.created_at as registered_on 
       FROM government_orgs g 
       JOIN users u ON g.user_id = u.id 
       ORDER BY g.created_at DESC`
    );
    res.json(govts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch Government orgs.' });
  }
});

// Admin Verify Government Org
app.post('/api/admin/govts/:id/verify', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      status: {
        type: 'string',
        required: true,
        values: ['VERIFIED', 'REJECTED', 'SUSPENDED', 'PENDING_VERIFICATION'],
      },
      notes: { type: 'string', max: 1000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { status, notes } = req.body;
    const gov = await getOne('SELECT * FROM government_orgs WHERE id = ?', [req.params.id]);
    if (!gov) return res.status(404).json({ error: 'Government department not found.' });

    await execute('UPDATE government_orgs SET verification_status = ?, verification_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      status,
      notes || '',
      req.params.id,
    ]);

    await execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        gov.user_id,
        `Government Department Access: ${status}`,
        `Your departmental account verification status has been updated to ${status}.`,
        'general',
      ]
    );

    await logAudit(
      req.user.id,
      req.user.email,
      'ADMIN',
      'GOVT_VERIFICATION_UPDATE',
      'government_orgs',
      gov.id,
      `Government org "${gov.organization_name}" status updated to ${status}`,
      req
    );

    res.json({ message: `Government department status updated to ${status}.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update government org verification status.' });
  }
});

// Admin Moderate Events (All Camps, all statuses)
app.get('/api/admin/events', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = `
      SELECT e.*, 
             u.name as organizer_name, 
             u.email as organizer_email, 
             u.mobile as organizer_phone,
             n.organization_name as ngo_name,
             g.organization_name as govt_name
      FROM events e 
      LEFT JOIN users u ON e.organizer_id = u.id 
      LEFT JOIN ngos n ON e.organizer_id = n.user_id
      LEFT JOIN government_orgs g ON e.organizer_id = g.user_id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      sql += ' AND e.status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (e.title LIKE ? OR e.venue LIKE ? OR u.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY e.created_at DESC';
    const events = await query(sql, params);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events for moderation.' });
  }
});

// Admin Moderate Camp Status (PUBLISHED, REJECTED, CANCELLED)
app.post('/api/admin/events/:id/status', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      status: { type: 'string', required: true, values: ['PUBLISHED', 'REJECTED', 'CANCELLED', 'APPROVED'] },
      rejectionReason: { type: 'string', max: 1000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { status, rejectionReason } = req.body; // PUBLISHED | REJECTED | CANCELLED | APPROVED
    const event = await getOne('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!event) return res.status(404).json({ error: 'Camp not found.' });

    await execute('UPDATE events SET status = ?, rejection_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      status,
      rejectionReason || null,
      req.params.id,
    ]);

    // Notify Organizer
    await execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        event.organizer_id,
        `Camp Status Update: ${status}`,
        status === 'PUBLISHED'
          ? `Your healthcare camp "${event.title}" has been approved and published live to the Arogya Sathi public portal!`
          : `Your healthcare camp "${event.title}" status is now ${status}.${rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
        'camp',
      ]
    );

    await logAudit(
      req.user.id,
      req.user.email,
      'ADMIN',
      'CAMP_STATUS_MODERATED',
      'events',
      event.id,
      `Moderated "${event.title}" to ${status}${rejectionReason ? ` (Reason: ${rejectionReason})` : ''}`,
      req
    );

    res.json({ message: `Healthcare camp status updated to ${status}.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update event status.' });
  }
});

// Admin Audit Trail Logs
app.get('/api/admin/audit-logs', authenticateToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const logs = await query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
});

// Community Camp Requests
app.post('/api/camp-requests', authenticateToken, async (req, res) => {
  try {
    const validationError = validateFields(req.body, {
      locality: { type: 'string', required: true, min: 2, max: 120 },
      campType: { type: 'string', required: true, min: 2, max: 120 },
      expectedPeople: { type: 'integer', min: 1, max: 100000 },
      preferredDate: { type: 'string', max: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ },
      requirements: { type: 'string', max: 2000 },
    });
    if (validationError) return res.status(400).json({ error: validationError });

    const { locality, campType, expectedPeople, preferredDate, requirements } = req.body;

    if (!locality || !campType) {
      return res.status(400).json({ error: 'Locality and camp type are required.' });
    }

    const result = await execute(
      'INSERT INTO camp_requests (user_id, locality, camp_type, expected_people, preferred_date, requirements, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, locality, campType, parseInt(expectedPeople, 10) || 30, preferredDate || '', requirements || '', 'SUBMITTED']
    );

    res.status(201).json({ message: 'Health camp request submitted successfully!', requestId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit camp request.' });
  }
});

app.get('/api/camp-requests', authenticateToken, requireRole('NGO', 'GOVERNMENT', 'ADMIN'), async (req, res) => {
  try {
    const requests = await query(
      `SELECT cr.*, u.name as requester_name, u.mobile as requester_phone 
       FROM camp_requests cr 
       JOIN users u ON cr.user_id = u.id 
       ORDER BY cr.created_at DESC`
    );
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch camp requests.' });
  }
});

// Platform Impact Analytics
app.get('/api/impact', async (req, res) => {
  try {
    const totalUsers = await getOne('SELECT COUNT(*) as count FROM users');
    const seniorUsers = await getOne('SELECT COUNT(*) as count FROM users WHERE role = "SENIOR_CITIZEN" OR age >= 60');
    const publishedCamps = await getOne('SELECT COUNT(*) as count FROM events WHERE status = "PUBLISHED"');
    const totalRegistrations = await getOne('SELECT COUNT(*) as count FROM registrations');
    const totalAttendees = await getOne('SELECT COUNT(*) as count FROM attendance');
    const verifiedNGOs = await getOne('SELECT COUNT(*) as count FROM ngos WHERE verification_status = "VERIFIED"');
    const verifiedGovt = await getOne('SELECT COUNT(*) as count FROM government_orgs WHERE verification_status = "VERIFIED"');

    res.json({
      totalUsers: totalUsers?.count || 0,
      seniorUsers: seniorUsers?.count || 0,
      publishedCamps: publishedCamps?.count || 0,
      totalRegistrations: totalRegistrations?.count || 0,
      totalAttendees: totalAttendees?.count || 0,
      verifiedNGOs: verifiedNGOs?.count || 0,
      verifiedGovt: verifiedGovt?.count || 0,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate platform impact analytics.' });
  }
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, 'body')) {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  }
  console.error('[API] Request failed:', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`[API] Arogy Sathi Production REST API Server running on http://localhost:${PORT}`);
});
