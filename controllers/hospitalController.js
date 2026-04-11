const Hospital = require('../models/Hospital');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * @desc    Get all hospitals
 * @route   GET /api/hospitals
 * @access  Public
 */
exports.getAllHospitals = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.city) {
      filter.city = { $regex: new RegExp(req.query.city, 'i') };
    }
    const hospitals = await Hospital.find(filter);
    res.status(200).json({ success: true, count: hospitals.length, data: hospitals });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new hospital
 * @route   POST /api/hospitals
 * @access  Private (Admin)
 */
exports.createHospital = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const hospital = await Hospital.create(req.body);
    res.status(201).json({ success: true, data: hospital });
  } catch (error) {
    next(error);
  }
};
