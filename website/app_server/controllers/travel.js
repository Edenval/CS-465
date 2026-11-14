const { listTrips } = require('../models/trips');

const travel = (req, res) => {
  res.render('travel', {
    title: 'Travel | Travlr Getaways',
    currentPage: 'travel',
    trips: listTrips()
  });
};

module.exports = { travel };
