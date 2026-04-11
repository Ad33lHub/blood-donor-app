const BloodRequest = require('../models/BloodRequest');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const handleValidationErrors = (req, res, errors) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }
  errors.array().forEach(err => req.flash('error_msg', err.msg));
  return res.redirect('back');
};

/**
 * @desc    Get all blood requests with search and pagination
 * @route   GET /api/requests
 * @access  Public
 */
exports.getAllRequests = async (req, res, next) => {
  try {
    let { urgency, status, bloodGroup, city, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const filter = {};
    if (urgency) filter.urgency = urgency;
    if (status) filter.status = status;
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter.city = { $regex: new RegExp(city, 'i') };

    const count = await BloodRequest.countDocuments(filter);
    const skip = (page - 1) * limit;

    const requests = await BloodRequest.find(filter)
      .populate('hospital', 'name city')
      .populate('postedBy', 'name')
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    res.status(200).json({ success: true, count, totalPages: Math.ceil(count / limit), currentPage: page, data: requests });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single blood request
 * @route   GET /api/requests/:id
 * @access  Public
 */
exports.getRequest = async (req, res, next) => {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id)
      .populate('hospital', 'name city address')
      .populate('postedBy', 'name email phone');
    
    if (!bloodRequest) return next(new AppError('Blood Request not found', 404));
    
    res.status(200).json({ success: true, data: bloodRequest });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new blood request
 * @route   POST /api/requests
 * @access  Private
 */
exports.createRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return handleValidationErrors(req, res, errors);

    req.body.postedBy = req.user.id;
    const bloodRequest = await BloodRequest.create(req.body);

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({ success: true, data: bloodRequest });
    }
    req.flash('success_msg', 'Blood request posted successfully');
    res.redirect('/requests');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update blood request status
 * @route   PATCH /api/requests/:id/status
 * @access  Private
 */
exports.updateRequestStatus = async (req, res, next) => {
  try {
    // For web UI, status might come from dropdown
    const { status } = req.body;
    if (!['open', 'fulfilled', 'cancelled'].includes(status)) {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Invalid status');
        return res.redirect('back');
      }
      return next(new AppError('Invalid status value', 400));
    }

    let bloodRequest = await BloodRequest.findById(req.params.id);
    if (!bloodRequest) return next(new AppError('Blood Request not found', 404));

    if (bloodRequest.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Not authorized to update this request');
        return res.redirect('/requests');
      }
      return next(new AppError('Not authorized to update this request', 403));
    }

    bloodRequest.status = status;
    await bloodRequest.save();

    if (req.originalUrl.startsWith('/api')) {
      return res.status(200).json({ success: true, data: bloodRequest });
    }
    req.flash('success_msg', 'Request status updated');
    res.redirect('/requests/' + bloodRequest._id);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete blood request
 * @route   DELETE /api/requests/:id
 * @access  Private
 */
exports.deleteRequest = async (req, res, next) => {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id);
    if (!bloodRequest) return next(new AppError('Blood Request not found', 404));

    if (bloodRequest.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Not authorized to delete this request');
        return res.redirect('/requests');
      }
      return next(new AppError('Not authorized to delete this request', 403));
    }

    await bloodRequest.deleteOne();
    
    if (req.originalUrl.startsWith('/api')) {
      return res.status(200).json({ success: true, message: 'Blood Request removed' });
    }
    req.flash('success_msg', 'Request deleted successfully');
    res.redirect('/requests');
  } catch (error) {
    next(error);
  }
};
