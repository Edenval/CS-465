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

  return { tripsList, tripsFindByCode };
}

module.exports = createTripController;
