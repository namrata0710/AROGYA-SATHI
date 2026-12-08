import jwt from 'jsonwebtoken';
import { getOne } from '../db.mjs';
import { supabase } from '../supabaseClient.mjs';
import * as config from '../config.mjs';

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const tokenMatch = /^Bearer\s+(\S+)$/i.exec(authHeader || '');
  const token = tokenMatch?.[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    if (supabase?.auth) {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data?.user) {
        const sbUser = data.user;
        req.user = {
          id: sbUser.id,
          email: sbUser.email,
          role: sbUser.role || 'USER',
          name: sbUser.user_metadata?.full_name || sbUser.email,
        };
        return next();
      }
    }
    return res.status(403).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Unauthorized. This action requires one of the following roles: ${allowedRoles.join(', ')}`,
      });
    }
    next();
  };
}

export async function requireVerifiedNGO(req, res, next) {
  if (req.user.role !== 'NGO' && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only registered NGOs can perform this action.' });
  }

  if (req.user.role === 'ADMIN') {
    return next();
  }

  try {
    const ngo = await getOne('SELECT verification_status FROM ngos WHERE user_id = ?', [req.user.id]);
    if (!ngo || ngo.verification_status !== 'VERIFIED') {
      return res.status(403).json({
        error: 'Your NGO verification is pending or rejected. You cannot publish public events until verified.',
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify NGO status.' });
  }
}

export async function requireVerifiedGovt(req, res, next) {
  if (req.user.role !== 'GOVERNMENT' && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only registered Government organizations can perform this action.' });
  }

  if (req.user.role === 'ADMIN') {
    return next();
  }

  try {
    const gov = await getOne('SELECT verification_status FROM government_orgs WHERE user_id = ?', [req.user.id]);
    if (!gov || gov.verification_status !== 'VERIFIED') {
      return res.status(403).json({
        error: 'Your Government account verification is pending or rejected.',
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify Government organization status.' });
  }
}
