# CS 465 Module Four: Travlr Getaways

This version continues my Module Three project and adds the database files for Module Four. The website and its original images, templates, and JSON-based trip display are unchanged. The database is seeded with the same three trips. The API and website refactor come in Module Five of the Full Stack Guide.

## Set up and run

First, install and start MongoDB Community Server. In VS Code, open the `travlr` folder and run:

```powershell
npm install
npm run seed
npm run check-db
npm test
npm start
```

`npm install` also creates an updated `package-lock.json` that should be committed to GitHub. `npm run seed` loads the sample data into MongoDB. **It clears and replaces existing documents in the `travlr.trips` collection**, so use it only with your local assignment database. `npm run check-db` reads the records and prints them in JSON. `npm test` runs the website tests from the previous module.

To check the site, open `http://localhost:3000/travel`. The Travel page still uses the local `trips.json` file at this stage, as it did in Module Three. The database connection and JSON API work will be expanded in Module Five.

If your MongoDB server uses a different connection string, set `MONGODB_URI` in PowerShell before running the commands:

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/travlr'
```

## Module Four changes

- `app_server/models/travlr.js` defines the Mongoose trip schema. The `code` and `name` fields are indexed, and the required fields match the guide. `description2` is retained because the existing site uses a second paragraph for each trip.
- `app_server/models/db.js` sets up the MongoDB connection, connection messages, and error handling.
- `app_server/models/seed.js` validates the trip records, clears the assignment collection, and inserts the three trips using Mongoose.
- `app_server/models/check-db.js` verifies the seeded records and prints the documents in JSON.
- `data/trips.json` keeps the original destinations, text, and image paths while adding `code`, `length`, `start`, `resort`, and `perPerson`. Dates and prices are sample data for this assignment.
- `bin/www` connects the database before starting the Express server.

The Module Three controller, `trips.js` JSON file reader, website routes, original tests, site styling, and Handlebars templates are all preserved. I did not add the Module Five API endpoints in this submission.

## Verify the seeded data in MongoDB Compass

1. Start your local MongoDB service.
2. Run `npm run seed` from the project folder.
3. In MongoDB Compass, connect to `mongodb://127.0.0.1:27017`.
4. Open the `travlr` database, then the `trips` collection.
5. Check that three trips appear, with the required fields and start dates.
6. Run `npm run check-db` to confirm the records can be retrieved in JSON format.

The seed file and code cannot demonstrate that MongoDB ran on your computer. Complete the Compass check before submission.

## GitHub branch and submission

Use your existing Git repository so that your earlier branches and commit history remain intact. Start from your completed and committed `module3` branch:

```powershell
git switch module3
git switch -c module4
```

Copy the updated files into your existing project folder and run the setup and verification commands above. If `module4` already exists, use `git switch module4` instead of creating it again. Then push the branch:

```powershell
git add .
git commit -m "Module Four database and seed setup"
git push -u origin module4
```

Create `travlr.zip` from your updated project. Include `data/trips.json`, the Mongoose files, your website, and the rest of the source files. Leave out `node_modules`, `.git`, and your local MongoDB database files. The original Travlr website assets were supplied for the course.
