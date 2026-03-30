const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const donorValidation = [
  body('name').notEmpty().trim().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('bloodGroup').isIn(['A+','A-','B+','B-','O+','O-','AB+','AB-']).withMessage('Invalid blood group'),
  body('age').notEmpty().isInt({ min: 18, max: 65 }).withMessage('Age must be between 18 and 65'),
  body('city').notEmpty().trim().withMessage('City is required'),
  body('phone').notEmpty().isMobilePhone('any').withMessage('Valid phone number is required')
];

router.get('/', donorController.getAllDonors);
router.get('/search', donorController.searchDonors);
router.get('/:id', donorController.getDonor);

router.post('/', protect, donorValidation, donorController.createDonor);
router.put('/:id', protect, donorController.updateDonor);
router.delete('/:id', protect, donorController.deleteDonor);

module.exports = router;
