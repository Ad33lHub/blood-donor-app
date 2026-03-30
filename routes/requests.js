const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const requestValidation = [
  body('patientName').notEmpty().trim().withMessage('Patient name is required'),
  body('bloodGroup').isIn(['A+','A-','B+','B-','O+','O-','AB+','AB-']).withMessage('Invalid blood group'),
  body('unitsNeeded').isInt({ min: 1 }).withMessage('At least 1 unit needed'),
  body('hospital').notEmpty().isMongoId().withMessage('Valid hospital ID required'),
  body('city').notEmpty().trim().withMessage('City is required'),
  body('contactPhone').notEmpty().isMobilePhone('any').withMessage('Valid phone number is required')
];

router.get('/', requestController.getAllRequests);
router.get('/:id', requestController.getRequest);

router.post('/', protect, requestValidation, requestController.createRequest);
router.put('/:id', protect, requestController.updateRequestStatus);
router.delete('/:id', protect, requestController.deleteRequest);

module.exports = router;
