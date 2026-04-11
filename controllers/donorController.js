const Donor = require('../models/Donor');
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
 * @desc    Get all donors with search and pagination
 * @route   GET /api/donors
 * @access  Public
 */
exports.getAllDonors = async (req, res, next) => {
  try {
    let { bloodGroup, city, isAvailable, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    
    const filter = {};
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter.city = { $regex: new RegExp(city, 'i') };
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';

    const count = await Donor.countDocuments(filter);
    const totalPages = Math.ceil(count / limit);
    const skip = (page - 1) * limit;

    const donors = await Donor.find(filter)
      .populate('hospital', 'name city')
      .populate('registeredBy', 'name')
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    res.status(200).json({ success: true, count, totalPages, currentPage: page, data: donors });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single donor
 * @route   GET /api/donors/:id
 * @access  Public
 */
exports.getDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id)
      .populate('hospital', 'name city')
      .populate('registeredBy', 'name email');
    
    if (!donor) return next(new AppError('Donor not found', 404));
    
    res.status(200).json({ success: true, data: donor });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new donor
 * @route   POST /api/donors
 * @access  Private
 */
exports.createDonor = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return handleValidationErrors(req, res, errors);

    req.body.registeredBy = req.user.id;
    // Checkbox mapping
    if (req.body.isAvailable === 'on') req.body.isAvailable = true;
    
    const donor = await Donor.create(req.body);

    if (req.originalUrl.startsWith('/api')) {
      return res.status(201).json({ success: true, data: donor });
    }
    req.flash('success_msg', 'Donor added successfully');
    res.redirect('/donors');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update donor
 * @route   PUT /api/donors/:id
 * @access  Private
 */
exports.updateDonor = async (req, res, next) => {
  try {
    let donor = await Donor.findById(req.params.id);
    if (!donor) return next(new AppError('Donor not found', 404));

    if (donor.registeredBy.toString() !== req.user.id && req.user.role !== 'admin') {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Not authorized to update this donor');
        return res.redirect('/donors');
      }
      return next(new AppError('Not authorized to update this donor', 403));
    }

    const allowedFields = ['name', 'bloodGroup', 'age', 'city', 'phone', 'email', 'isAvailable', 'lastDonated', 'hospital'];
    const updateData = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updateData[key] = req.body[key];
    }
    
    if (req.body.isAvailable === 'on') updateData.isAvailable = true;
    else if (req.body.isAvailable === undefined && !req.originalUrl.startsWith('/api')) updateData.isAvailable = false;

    donor = await Donor.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    
    if (req.originalUrl.startsWith('/api')) {
      return res.status(200).json({ success: true, data: donor });
    }
    req.flash('success_msg', 'Donor updated successfully');
    res.redirect('/donors');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete donor
 * @route   DELETE /api/donors/:id
 * @access  Private
 */
exports.deleteDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return next(new AppError('Donor not found', 404));

    if (donor.registeredBy.toString() !== req.user.id && req.user.role !== 'admin') {
      if (!req.originalUrl.startsWith('/api')) {
        req.flash('error_msg', 'Not authorized to delete this donor');
        return res.redirect('/donors');
      }
      return next(new AppError('Not authorized to delete this donor', 403));
    }

    await donor.deleteOne();
    
    if (req.originalUrl.startsWith('/api')) {
      return res.status(200).json({ success: true, message: 'Donor removed' });
    }
    req.flash('success_msg', 'Donor removed successfully');
    res.redirect('/donors');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search donors (API only)
 * @route   GET /api/donors/search
 * @access  Public
 */
exports.searchDonors = async (req, res, next) => {
  try {
    let { bloodGroup, city, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const filter = { isAvailable: true };
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (city) filter.city = { $regex: new RegExp(city, 'i') };

    const count = await Donor.countDocuments(filter);
    const skip = (page - 1) * limit;

    const donors = await Donor.find(filter)
      .populate('hospital', 'name city')
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    res.status(200).json({ success: true, count, totalPages: Math.ceil(count / limit), currentPage: page, data: donors });
  } catch (error) {
    next(error);
  }
};
