const express = require('express');
const createTripController = require('../controllers/trips');
const createAuthController = require('../controllers/authentication');
const { requireAdmin } = require('../security/tokens');

function createApiRouter(Trip, auth) {
  const router = express.Router();
  const tripsController = createTripController(Trip);

  const authentication = createAuthController(auth);
  const admin = requireAdmin(auth.secret);

  router.use(express.json());
  router.post('/register', authentication.register);
  router.post('/login', authentication.login);

  router.post('/trips', admin, tripsController.tripsAdd);
  router.put('/trips/:tripCode', admin, tripsController.tripsUpdate);
  router.delete('/trips/:tripCode', admin, tripsController.tripsDelete);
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
