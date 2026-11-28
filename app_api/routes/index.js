const express = require('express');
const createTripController = require('../controllers/trips');

function createApiRouter(Trip) {
  const router = express.Router();
  const tripsController = createTripController(Trip);

  router.get('/trips', tripsController.tripsList);
  router.get('/trips/:tripCode', tripsController.tripsFindByCode);

  router.use((req, res) => {
    res.status(404).json({ message: 'API route not found.' });
  });

  router.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status === 400 ? 400 : 500;
    res.status(status).json({
      message: status === 400 ? 'Invalid request.' : 'An API error occurred.'
    });
  });

  return router;
}

module.exports = createApiRouter;
