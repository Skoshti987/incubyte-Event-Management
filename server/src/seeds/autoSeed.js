const User = require('../models/User');
const Event = require('../models/Event');
const { populateDefaultData } = require('./seed');

async function ensureDefaultSeed() {
  const [userCount, eventCount] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
  ]);

  if (userCount === 0 && eventCount === 0) {
    console.log('Empty database detected — auto-seeding default EventFlow data...');
    await populateDefaultData();
    console.log('Auto-seed complete.');
  }
}

module.exports = { ensureDefaultSeed };
