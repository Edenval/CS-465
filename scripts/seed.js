const { connect, disconnect } = require('../app_api/models/db');
const Trip = require('../app_api/models/travlr');
const trips = require('../data/trips.json');

async function seed() {
  try {
    await connect();
    await Trip.init();

    // Read the trip list from JSON to populate the database.
    for (const trip of trips) {
      await Trip.updateOne({ code: trip.code }, { $set: trip }, {
        upsert: true,
        runValidators: true
      });
    }
    // Remove the earlier short-code copies of these sample trips, if present.
    const oldCodes = { GALE001: 'GALE', DAWS002: 'DAWS', CLAI003: 'CLAI' };
    const oldTrips = trips.filter(trip => oldCodes[trip.code]).map(trip => ({
      code: oldCodes[trip.code],
      name: trip.name,
      image: trip.image
    }));
    if (oldTrips.length) await Trip.deleteMany({ $or: oldTrips });
    console.log(`Imported ${trips.length} trips.`);
  } catch (error) {
    console.error('Could not import trips:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnect();
  }
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
