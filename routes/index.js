const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const Hospital = require('../models/Hospital');
const { protect } = require('../middleware/authMiddleware');

const authController = require('../controllers/authController');
const donorController = require('../controllers/donorController');
const requestController = require('../controllers/requestController');

// Helper to support both API and render redirects by extending res for these web routes
// Actually, it's safer to just point to controllers that handle req.originalUrl
// BUT for simpler POST, let's just use the controllers directly and we will update Controllers to redirect.

// Home & Dashboard
router.get('/', async (req, res) => {
  const donorCount = await Donor.countDocuments();
  const requestCount = await BloodRequest.countDocuments({ status: 'open' });
  const cities = await Donor.distinct('city');
  res.render('index', { donorCount, requestCount, cityCount: cities.length || 0 });
});

router.get('/dashboard', protect, async (req, res) => {
  const donorCount = await Donor.countDocuments();
  const openRequests = await BloodRequest.countDocuments({ status: 'open' });
  const fulfilledRequests = await BloodRequest.countDocuments({ status: 'fulfilled' });
  const userCount = await User.countDocuments();
  
  const recentRequests = await BloodRequest.find().sort('-createdAt').limit(5).populate('hospital', 'name');
  const recentDonors = await Donor.find().sort('-createdAt').limit(5).populate('hospital', 'name');

  res.render('dashboard', {
    stats: { donorCount, openRequests, fulfilledRequests, userCount },
    recentRequests,
    recentDonors
  });
});

// Auth
router.get('/login', (req, res) => res.render('auth/login'));
router.get('/register', (req, res) => res.render('auth/register'));
router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/logout', authController.logout);

// Donors
router.get('/donors', async (req, res) => {
  let { bloodGroup, city, isAvailable, page = 1 } = req.query;
  const limit = 10;
  const filter = {};
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = { $regex: new RegExp(city, 'i') };
  if (isAvailable) filter.isAvailable = isAvailable === 'true';

  const count = await Donor.countDocuments(filter);
  const donors = await Donor.find(filter)
    .populate('hospital', 'name')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort('-createdAt');

  res.render('donors/index', {
    donors,
    currentPage: parseInt(page),
    totalPages: Math.ceil(count / limit),
    query: req.query
  });
});

router.get('/donors/new', protect, async (req, res) => {
  const hospitals = await Hospital.find();
  res.render('donors/form', { donor: {}, hospitals });
});

router.get('/donors/:id', async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id).populate('hospital registeredBy');
    if (!donor) return res.redirect('/donors');
    res.render('donors/show', { donor });
  } catch (err) { next(err); }
});

router.get('/donors/:id/edit', protect, async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.redirect('/donors');
    const hospitals = await Hospital.find();
    res.render('donors/form', { donor, hospitals });
  } catch (err) { next(err); }
});

router.post('/donors', protect, donorController.createDonor);
router.put('/donors/:id', protect, donorController.updateDonor);
router.post('/donors/:id/delete', protect, donorController.deleteDonor);

// Requests
router.get('/requests', async (req, res) => {
  let { urgency, status, bloodGroup, city, page = 1 } = req.query;
  const limit = 10;
  const filter = {};
  if (urgency) filter.urgency = urgency;
  if (status) filter.status = status;
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = { $regex: new RegExp(city, 'i') };

  const count = await BloodRequest.countDocuments(filter);
  const requests = await BloodRequest.find(filter)
    .populate('hospital', 'name')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort('-createdAt');

  res.render('requests/index', {
    requests,
    currentPage: parseInt(page),
    totalPages: Math.ceil(count / limit),
    query: req.query
  });
});

router.get('/requests/new', protect, async (req, res) => {
  const hospitals = await Hospital.find();
  res.render('requests/form', { request: {}, hospitals });
});

router.get('/requests/:id', async (req, res, next) => {
  try {
    const reqData = await BloodRequest.findById(req.params.id).populate('hospital postedBy');
    if (!reqData) return res.redirect('/requests');
    const matchingDonors = await Donor.find({ bloodGroup: reqData.bloodGroup, city: reqData.city, isAvailable: true }).limit(5);
    res.render('requests/show', { request: reqData, matchingDonors });
  } catch (err) { next(err); }
});

router.post('/requests', protect, requestController.createRequest);
router.put('/requests/:id', protect, requestController.updateRequestStatus);
router.post('/requests/:id/delete', protect, requestController.deleteRequest);

// Hospitals (Views)
router.get('/hospitals', async (req, res) => {
  const hospitals = await Hospital.find();
  res.render('hospitals/index', { hospitals });
});

module.exports = router;
