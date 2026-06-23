import express from 'express';
import { createToken, protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, title } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: 'Name, email, and an 8 character password are required.' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: 'Email is already registered.' });
    const user = new User({ name, email, password, title });
    await user.save();
    res.status(201).json({ user, token: createToken(user._id) });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
    if (!user || !(await user.matchPassword(req.body.password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    res.json({ user, token: createToken(user._id) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean();
    res.json({ user: req.user, notifications });
  } catch (error) {
    next(error);
  }
});

export default router;
