const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const token = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '30d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, currency } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    const user = await User.create({ name, email, password, currency });
    res.status(201).json({ success: true, token: token(user._id), user: { id: user._id, name: user.name, email: user.email, currency: user.currency } });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    res.json({ success: true, token: token(user._id), user: { id: user._id, name: user.name, email: user.email, currency: user.currency } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getMe = (req, res) => res.json({ success: true, user: req.user });
