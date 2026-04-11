const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const handleValidationErrors = (req, res, errors) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }
  errors.array().forEach(err => req.flash('error_msg', err.msg));
  return res.redirect('back');
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return handleValidationErrors(req, res, errors);

    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'User already exists');
        return res.redirect('back');
      }
      return next(new AppError('User already exists', 400));
    }

    const user = await User.create({ name, email, password });

    const token = generateToken(user._id, user.role);
    if (req.session) {
      req.session.token = token;
      req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    }

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }
    req.flash('success_msg', 'Registered successfully');
    res.redirect('/dashboard');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return handleValidationErrors(req, res, errors);

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Invalid credentials');
        return res.redirect('back');
      }
      return next(new AppError('Invalid credentials', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Invalid credentials');
        return res.redirect('back');
      }
      return next(new AppError('Invalid credentials', 401));
    }

    const token = generateToken(user._id, user.role);
    if (req.session) {
      req.session.token = token;
      req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    }

    if (req.originalUrl.startsWith('/api')) {
      return res.status(200).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }
    req.flash('success_msg', 'Logged in successfully');
    res.redirect('/dashboard');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user / Clear session
 * @route   GET /api/auth/logout
 * @access  Public
 */
exports.logout = (req, res) => {
  if (req.session) {
    req.session.destroy(err => {
      res.clearCookie('connect.sid');
      if (req.originalUrl.startsWith('/api')) {
        return res.status(200).json({ success: true, message: 'Logged out successfully' });
      }
      res.redirect('/');
    });
  } else {
    res.redirect('/');
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
