const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobilePattern = /^\+?[0-9\s()-]{7,20}$/;

export function validateFields(body, rules) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];
    if (value === undefined || value === null || value === '') {
      if (rule.required) return `${field} is required.`;
      continue;
    }

    if (rule.type === 'string') {
      if (typeof value !== 'string') return `${field} must be a string.`;
      const trimmed = value.trim();
      if (rule.min !== undefined && trimmed.length < rule.min) {
        return `${field} must be at least ${rule.min} characters long.`;
      }
      if (rule.max !== undefined && trimmed.length > rule.max) {
        return `${field} must be no more than ${rule.max} characters long.`;
      }
      if (rule.email && (trimmed.length > 254 || !emailPattern.test(trimmed))) {
        return `${field} must be a valid email address.`;
      }
      if (rule.mobile) {
        const mobileDigits = trimmed.match(/\d/g)?.length || 0;
        if (!mobilePattern.test(trimmed) || mobileDigits < 7 || mobileDigits > 15) {
          return `${field} must be a valid phone number.`;
        }
      }
      if (rule.pattern && !rule.pattern.test(trimmed)) {
        return `${field} has an invalid format.`;
      }
      if (rule.values && !rule.values.includes(trimmed)) {
        return `${field} has an invalid value.`;
      }
      if (rule.url) {
        try {
          const parsed = new URL(trimmed);
          if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
        } catch {
          return `${field} must be a valid HTTP or HTTPS URL.`;
        }
      }
    } else if (rule.type === 'integer') {
      const parsed = typeof value === 'number' ? value : Number(value);
      if (!Number.isSafeInteger(parsed)) return `${field} must be a whole number.`;
      if (rule.min !== undefined && parsed < rule.min) return `${field} must be at least ${rule.min}.`;
      if (rule.max !== undefined && parsed > rule.max) return `${field} must be no more than ${rule.max}.`;
    } else if (rule.type === 'boolean' && typeof value !== 'boolean') {
      return `${field} must be true or false.`;
    }
  }

  return null;
}

function isSafeJsonValue(value, depth = 0) {
  if (depth > 6) return false;
  if (typeof value === 'string') return value.length <= 20000;
  if (typeof value === 'number') return Number.isFinite(value);
  if (value === null || typeof value === 'boolean') return true;
  if (Array.isArray(value)) return value.length <= 100 && value.every((item) => isSafeJsonValue(item, depth + 1));
  if (typeof value === 'object') {
    const entries = Object.entries(value);
    return entries.length <= 100 && entries.every(
      ([key, item]) => key.length <= 100 && isSafeJsonValue(item, depth + 1)
    );
  }
  return false;
}

export function validateRequestShape(req, res, next) {
  const body = req.body;
  if (body !== undefined && (!body || typeof body !== 'object' || Array.isArray(body) || !isSafeJsonValue(body))) {
    return res.status(400).json({ error: 'Request body contains invalid or oversized data.' });
  }

  for (const value of Object.values(req.query)) {
    if (typeof value !== 'string' || value.length > 200) {
      return res.status(400).json({ error: 'Query parameters must be single strings of at most 200 characters.' });
    }
  }
  next();
}

export function validateIdParam(req, res, next, value) {
  if (!/^[1-9]\d{0,14}$/.test(value)) {
    return res.status(400).json({ error: 'ID must be a positive integer.' });
  }
  next();
}

export const commonRules = {
  email: { type: 'string', required: true, max: 254, email: true },
  password: { type: 'string', required: true, min: 8, max: 128 },
  name: { type: 'string', required: true, min: 2, max: 100 },
  mobile: { type: 'string', max: 20, mobile: true },
};
