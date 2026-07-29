const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const Service = require('../models/Service');

/**
 * Creates a booking inside a MongoDB transaction to ensure ACID properties:
 * - Atomicity: slot increment + booking creation succeed or fail together
 * - Consistency: unique partial index prevents double-booking
 * - Isolation: transaction isolation prevents concurrent race conditions
 * - Durability: committed data persists after server restart
 */
const createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { slotId, paymentMethod, notes } = req.body;
    const userId = req.user._id;

    session.startTransaction();

    const slot = await Slot.findById(slotId).session(session);
    if (!slot || !slot.isActive) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }

    if (slot.bookedCount >= slot.capacity) {
      await session.abortTransaction();
      return res.status(409).json({ success: false, message: 'This slot is no longer available' });
    }

    const service = await Service.findById(slot.service).session(session);
    if (!service || !service.isActive) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Service not available' });
    }

    const updatedSlot = await Slot.findOneAndUpdate(
      {
        _id: slotId,
        bookedCount: { $lt: slot.capacity },
        isActive: true,
      },
      { $inc: { bookedCount: 1 } },
      { new: true, session }
    );

    if (!updatedSlot) {
      await session.abortTransaction();
      return res.status(409).json({ success: false, message: 'Slot was just booked by another user' });
    }

    const paymentStatus = paymentMethod === 'prepaid' ? 'paid' : 'pending';

    const [booking] = await Booking.create(
      [
        {
          user: userId,
          service: service._id,
          slot: slotId,
          paymentMethod,
          paymentStatus,
          amount: service.price,
          notes,
          status: 'confirmed',
        },
      ],
      { session }
    );

    await session.commitTransaction();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('service', 'name category durationMinutes price')
      .populate('slot', 'date startTime endTime')
      .populate('user', 'name email phone');

    res.status(201).json({ success: true, data: populatedBooking });
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This slot has already been booked',
      });
    }

    if (error.message?.includes('Transaction numbers are only allowed on a replica set')) {
      return res.status(503).json({
        success: false,
        message:
          'MongoDB replica set required for transactions. Run: mongosh --eval "rs.initiate()"',
      });
    }

    res.status(500).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

const getMyBookings = async (req, res) => {
  try {
    const { filter: statusFilter } = req.query;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const query = { user: req.user._id };

    if (statusFilter === 'upcoming') {
      query.status = { $in: ['pending', 'confirmed'] };
    } else if (statusFilter === 'past') {
      query.status = { $in: ['completed', 'cancelled'] };
    }

    const bookings = await Booking.find(query)
      .populate('service', 'name category durationMinutes price')
      .populate('slot', 'date startTime endTime')
      .sort({ createdAt: -1 });

    const enriched = bookings.map((b) => {
      const slotDate = b.slot?.date ? new Date(b.slot.date) : null;
      const isUpcoming =
        b.status === 'confirmed' || b.status === 'pending'
          ? slotDate && slotDate >= today
          : false;
      return { ...b.toObject(), isUpcoming };
    });

    let filtered = enriched;
    if (statusFilter === 'upcoming') {
      filtered = enriched.filter(
        (b) => b.isUpcoming && !['cancelled', 'completed'].includes(b.status)
      );
    } else if (statusFilter === 'past') {
      filtered = enriched.filter(
        (b) => !b.isUpcoming || ['cancelled', 'completed'].includes(b.status)
      );
    }

    res.json({ success: true, data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id })
      .populate('service', 'name category durationMinutes price description')
      .populate('slot', 'date startTime endTime')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
      status: { $in: ['pending', 'confirmed'] },
    }).session(session);

    if (!booking) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Booking not found or already cancelled' });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    if (booking.paymentMethod === 'prepaid' && booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }
    await booking.save({ session });

    await Slot.findByIdAndUpdate(booking.slot, { $inc: { bookedCount: -1 } }, { session });

    await session.commitTransaction();

    const populated = await Booking.findById(booking._id)
      .populate('service', 'name category durationMinutes price')
      .populate('slot', 'date startTime endTime');

    res.json({ success: true, data: populated, message: 'Booking cancelled successfully' });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
