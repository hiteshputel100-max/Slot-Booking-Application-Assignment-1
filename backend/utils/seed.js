require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Slot = require('../models/Slot');

const KINETICAGE_SERVICES = [
  {
    name: 'Senior Mobility Assessment',
    description:
      'Comprehensive evaluation of mobility, balance, and functional movement tailored for seniors.',
    category: 'assessment',
    durationMinutes: 60,
    price: 1499,
  },
  {
    name: 'Balance & Fall Prevention Program',
    description:
      'Evidence-based exercises to improve stability, coordination, and confidence in daily movement.',
    category: 'mobility',
    durationMinutes: 45,
    price: 999,
  },
  {
    name: 'Gentle Strength Training',
    description:
      'Low-impact strength sessions designed to maintain muscle mass and bone health for active aging.',
    category: 'wellness',
    durationMinutes: 60,
    price: 899,
  },
  {
    name: 'Flexibility & Stretching Sessions',
    description:
      'Guided stretching routines to improve range of motion and reduce stiffness in joints.',
    category: 'wellness',
    durationMinutes: 45,
    price: 699,
  },
  {
    name: 'Post-Rehabilitation Mobility',
    description:
      'Specialized recovery sessions for seniors transitioning from injury or surgery back to daily activity.',
    category: 'rehabilitation',
    durationMinutes: 60,
    price: 1299,
  },
  {
    name: 'Group Wellness Class',
    description:
      'Social, instructor-led wellness sessions combining light cardio, mobility, and mindfulness.',
    category: 'wellness',
    durationMinutes: 60,
    price: 499,
  },
];

const TIME_SLOTS = [
  { startTime: '09:00', endTime: '10:00' },
  { startTime: '10:30', endTime: '11:30' },
  { startTime: '12:00', endTime: '13:00' },
  { startTime: '14:00', endTime: '15:00' },
  { startTime: '15:30', endTime: '16:30' },
  { startTime: '17:00', endTime: '18:00' },
];

const getStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const seed = async () => {
  await connectDB();

  await Promise.all([Booking.deleteMany({}), Slot.deleteMany({}), Service.deleteMany({})]);

  const services = await Service.insertMany(KINETICAGE_SERVICES);
  console.log(`Seeded ${services.length} KineticAge services`);

  const today = getStartOfDay(new Date());
  const slots = [];

  for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);

    for (const service of services) {
      const slotsForService =
        service.name === 'Group Wellness Class'
          ? TIME_SLOTS.slice(0, 4)
          : TIME_SLOTS;

      for (const time of slotsForService) {
        slots.push({
          service: service._id,
          date,
          startTime: time.startTime,
          endTime: time.endTime,
          capacity: service.name === 'Group Wellness Class' ? 8 : 1,
          bookedCount: 0,
          isActive: true,
        });
      }
    }
  }

  await Slot.insertMany(slots);
  console.log(`Seeded ${slots.length} slots for the next 3 days`);

  console.log('Database seeded successfully');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
