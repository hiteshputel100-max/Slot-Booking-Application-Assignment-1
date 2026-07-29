const Slot = require('../models/Slot');

const getStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getAvailableSlots = async (req, res) => {
  try {
    const today = getStartOfDay(new Date());
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 3);

    const filter = {
      date: { $gte: today, $lt: endDate },
      isActive: true,
      $expr: { $lt: ['$bookedCount', '$capacity'] },
    };

    if (req.query.serviceId) {
      filter.service = req.query.serviceId;
    }

    const slots = await Slot.find(filter)
      .populate('service', 'name category durationMinutes price')
      .sort({ date: 1, startTime: 1 });

    res.json({ success: true, data: slots, meta: { from: today, to: endDate } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getSlotById = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id).populate(
      'service',
      'name category durationMinutes price description'
    );

    if (!slot || !slot.isActive) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }

    res.json({ success: true, data: slot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAvailableSlots, getSlotById };
