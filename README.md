# CS 465 Module Four: Travlr Getaways

For Module Four, I added MongoDB and Mongoose to my existing Travlr Getaways project. I kept the website from Module Three and used the same three trips to populate the database. I also created a schema to define the trip information and added validation to make sure the required fields are included.

The Travel page still uses the original JSON file to display the trips. The database setup in this module will be used for further integration in the next part of the project.

## Running the Project

MongoDB Community Server and Node.js are required to run the application. Once MongoDB is running, open the project folder in VS Code and enter the following commands:

```
npm install
npm run seed
npm run check-db
npm test
npm start
```

- `npm install` installs the project dependencies.
- `npm run seed` clears the existing trip records and loads the three trips from `data/trips.json` into MongoDB.
- `npm run check-db` retrieves the saved trips and displays them in JSON format.
- `npm test` runs the automated website tests.
- `npm start` starts the Travlr application.

The website can be viewed at `http://localhost:3000/`, and the Travel page is available at `http://localhost:3000/travel`.

## Database Files

I added the following files to connect the application to MongoDB and work with the trip data:

- `app_server/models/db.js` - Sets up the MongoDB connection using Mongoose and handles connection errors and disconnections.
- `app_server/models/travlr.js` - Defines the trip schema and validates the required fields.
- `app_server/models/seed.js` - Reads the trip data from the JSON file and inserts the records into MongoDB.
- `app_server/models/check-db.js` - Retrieves the saved records and checks that the expected trips are present.
- `data/trips.json` - Contains the three sample trips and the additional information needed for the database.

I also updated `bin/www` so the application connects to MongoDB before starting the server. The original website files, images, and Handlebars templates were kept.

## Testing

I tested the database using MongoDB Compass and confirmed that the `travlr` database contains a `trips` collection with three documents:

- Gale Reef
- Dawson's Reef
- Claire's REEF

Each document includes the trip code, name, length, start date, resort, price, image path, and description fields.

I also ran `npm run check-db` to verify that the records could be retrieved in JSON format. The database check completed successfully, and all 13 automated website tests passed.

Finally, I started the application and confirmed that the Travel page still displays the three trips correctly.

## GitHub

The Module Four changes were committed and pushed to the `module4` branch of my existing CS 465 repository. The previous module branches were kept for reference.
