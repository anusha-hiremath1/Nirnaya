import { User } from '../models/User.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import { ensureDemoUserAndSeed } from '../utils/seedData.js';

const setAuthCookie = (req, res, token) => {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('nirnaya_token', token, {
    httpOnly: true,
    secure: Boolean(isHttps),
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: Boolean(isHttps),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

const serializeUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  businessName: user.businessName,
  gstin: user.gstin,
  phone: user.phone,
  preferredLanguage: user.preferredLanguage,
  primaryChannel: user.primaryChannel,
  hubLocation: user.hubLocation,
  guardrails: user.guardrails,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, businessName } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Valid email is required.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      businessName: typeof businessName === 'string' && businessName.trim() ? businessName.trim() : `${name.trim()}'s Store`,
    });

    const token = signAuthToken(user._id);
    setAuthCookie(req, res, token);

    res.status(201).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user._id);
    setAuthCookie(req, res, token);

    res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const demoLogin = async (req, res, next) => {
  try {
    const { user } = await ensureDemoUserAndSeed();
    const token = signAuthToken(user._id);
    setAuthCookie(req, res, token);

    res.json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie('nirnaya_token', {
    httpOnly: true,
    secure: Boolean(isHttps),
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'businessName',
      'gstin',
      'phone',
      'preferredLanguage',
      'primaryChannel',
      'hubLocation',
      'guardrails',
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        if (key === 'guardrails' && typeof req.body.guardrails === 'object' && req.body.guardrails !== null) {
          updates.guardrails = {
            maxDiscount: Number(req.body.guardrails.maxDiscount ?? req.user.guardrails?.maxDiscount ?? 25),
            minMarginFloor: Number(req.body.guardrails.minMarginFloor ?? req.user.guardrails?.minMarginFloor ?? 18.5),
            maxAutoPOSpend: Number(req.body.guardrails.maxAutoPOSpend ?? req.user.guardrails?.maxAutoPOSpend ?? 50000),
            whatsappAlerts: Boolean(req.body.guardrails.whatsappAlerts ?? true),
            dailyEmailDigest: Boolean(req.body.guardrails.dailyEmailDigest ?? true),
            lowStockGuardrail: Boolean(req.body.guardrails.lowStockGuardrail ?? true),
          };
        } else if (typeof req.body[key] === 'string') {
          updates[key] = req.body[key].trim();
        }
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      user: serializeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};
