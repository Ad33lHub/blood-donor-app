const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const hospitalValidation = [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('city').notEmpty().trim().withMessage('City is required'),
  body('address').notEmpty().withMessage('Address is required')
];

router.get('/', hospitalController.getAllHospitals);
router.post('/', protect, adminOnly, hospitalValidation, hospitalController.createHospital);

module.exports = router;
