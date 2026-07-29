const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('slotId').isMongoId().withMessage('Valid slot ID is required'),
    body('paymentMethod').isIn(['prepaid', 'cod']).withMessage('Payment method must be prepaid or cod'),
    body('notes').optional().trim().isLength({ max: 500 }),
  ],
  validate,
  createBooking
);

router.get('/', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;
