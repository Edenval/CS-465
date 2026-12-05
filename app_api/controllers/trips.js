function createTripController(Trip) {
  const tripsList = async (req, res) => {
    try {
      const trips = await Trip.find({}).sort({ _id: 1 }).exec();
      return res.status(200).json(trips);
    } catch (error) {
      return res.status(500).json({ message: 'Unable to retrieve trips.' });
    }
  };

  const tripsFindByCode = async (req, res) => {
    try {
      const code = req.params.tripCode.toUpperCase();
      const trips = await Trip.find({ code }).exec();

      if (trips.length === 0) {
        return res.status(404).json({ message: 'Trip not found.' });
      }

      return res.status(200).json(trips[0]);
    } catch (error) {
      return res.status(500).json({ message: 'Unable to retrieve the trip.' });
    }
  };

  const fields = ['code', 'name', 'length', 'start', 'resort', 'perPerson',
    'image', 'description', 'description2'];

  // Copy only trip fields from the request body.
  function tripData(body) {
    const trip = {};
    for (const field of fields) {
      if (!body || typeof body[field] !== 'string' || !body[field].trim()) {
        throw new Error(`${field} is required.`);
      }
      trip[field] = body[field].trim();
    }
    trip.code = trip.code.toUpperCase();
    if (!/^[A-Z0-9_-]+$/.test(trip.code)) throw new Error('Invalid trip code.');
    const date = new Date(trip.start);
    if (Number.isNaN(date.getTime())) throw new Error('Invalid start date.');
    trip.start = date.toISOString();
    return trip;
  }

  function writeError(res, error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A trip with that code already exists.' });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: 'Unable to save trip changes.' });
  }

  const tripsAdd = async (req, res) => {
    let trip;
    try {
      trip = tripData(req.body);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
    try {
      const created = await Trip.create(trip);
      return res.status(201).json(created);
    } catch (error) {
      return writeError(res, error);
    }
  };

  const tripsUpdate = async (req, res) => {
    const code = req.params.tripCode.toUpperCase();
    let trip;
    try {
      trip = tripData({ ...req.body, code: req.body?.code ?? code });
      if (trip.code !== code) throw new Error('The trip code cannot be changed.');
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
    try {
      const updated = await Trip.findOneAndUpdate({ code }, { $set: trip }, {
        new: true, runValidators: true
      }).exec();
      if (!updated) return res.status(404).json({ message: 'Trip not found.' });
      return res.status(200).json(updated);
    } catch (error) {
      return writeError(res, error);
    }
  };

  const tripsDelete = async (req, res) => {
    try {
      const code = req.params.tripCode.toUpperCase();
      const deleted = await Trip.findOneAndDelete({ code }).exec();
      if (!deleted) return res.status(404).json({ message: 'Trip not found.' });
      return res.status(200).json({ message: 'Trip deleted.' });
    } catch (error) {
      return writeError(res, error);
    }
  };

  return { tripsList, tripsFindByCode, tripsAdd, tripsUpdate, tripsDelete };
}

module.exports = createTripController;
