const travel = async (req, res, next) => {
  // Get trip data from the API instead of accessing the database here.
  const apiUrl = process.env.TRAVLR_API_URL ||
    `http://127.0.0.1:${req.socket.localPort}/api/trips`;

  try {
    const response = await fetch(apiUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      throw new Error(`Trip API returned status ${response.status}`);
    }

    const trips = await response.json();
    if (!Array.isArray(trips)) {
      throw new Error('Trip API did not return a list.');
    }

    res.render('travel', {
      title: 'Travel | Travlr Getaways',
      currentPage: 'travel',
      trips
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { travel };
