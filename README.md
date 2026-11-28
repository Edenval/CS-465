# CS 465 Module Five: Travlr Getaways

The Travel page now gets its trip data from a REST API. I moved the data access into `app_api`, which uses Mongoose to query MongoDB. The controllers in `app_server` still handle the website and its Handlebars views. The original page layout, images, and trip descriptions are unchanged.

## Running the project

Use Node.js 18 or later and start a local MongoDB server. From the `travlr` folder, run:

```powershell
npm ci
npm run seed
npm start
```

The seed script reads `data/trips.json` and inserts or updates trips by code. It also removes the older short-code copies of the sample trips, if present. Other records are left alone. The default database is `travlr` at `mongodb://127.0.0.1:27017/travlr`. Set the `MONGODB_URI` environment variable before seeding and starting the application to use a different database.

The home page is at http://localhost:3000/ and the Travel page is at http://localhost:3000/travel. The default port is 3000. Set `PORT` to use another port.

## API routes

| Method | Endpoint | Response |
| --- | --- | --- |
| GET | `/api/trips` | Array of trip records (200) |
| GET | `/api/trips/GALE001` | Gale Reef record (200) |
| GET | `/api/trips/DAWS002` | Dawson’s Reef record (200) |
| GET | `/api/trips/CLAI003` | Claire’s REEF record (200) |
| GET | `/api/trips/UNKNOWN` | Trip not found (404) |

Both trip handlers use Mongoose's `find()` method. The list handler queries the entire collection. The detail handler uses the tripCode route parameter to find a matching trip by its code and returns the record as a JSON object. If a database query fails, the API returns a JSON error with status 500. Unknown API routes return 404.

The Travel controller makes a GET request to `/api/trips`, parses the JSON response, and passes the array to the existing trip template. It does not query MongoDB or read the seed file directly. An unsuccessful API request is passed to the website error handler.

## Project files

- `app_api/models/db.js` - MongoDB connection
- `app_api/models/travlr.js` - Mongoose trip schema
- `app_api/controllers/trips.js` - Trip queries and JSON responses
- `app_api/routes/index.js` - API endpoint definitions
- `app_server/controllers/travel.js` - Retrieves trip data over HTTP
- `app_server/views/` - Existing Handlebars templates and partials
- `data/trips.json` - Initial trip records with the original Module Four codes, dates, prices, and descriptions
- `scripts/seed.js` - Loads the initial data into MongoDB

## Testing

With the database seeded and the application running, import `postman/Travlr.postman_collection.json` into Postman. Run the collection using its default `baseUrl` of `http://localhost:3000`. The requests check the trip list, individual records, code matching, JSON responses, and missing resources.

Run `npm test` for the additional website and API checks. These use test trip records in place of database queries, so MongoDB is not required for this command. Postman should still be run against the actual MongoDB-backed application.

The original Travlr website assets were provided with the course. The contact form remains a demonstration and does not send messages.
