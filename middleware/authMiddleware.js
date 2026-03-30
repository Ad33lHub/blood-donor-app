const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.session && req.session.token) {
    token = req.session.token;
  }

  if (!token) {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    req.flash('error_msg', 'Please log in to view that resource');
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    res.locals.user = req.user;
    next();
  } catch (error) {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    req.flash('error_msg', 'Token failed or expired');
    return res.redirect('/login');
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    req.flash('error_msg', 'Not authorized to access this route');
    return res.redirect('/');
  }
};

module.exports = { protect, adminOnly };
