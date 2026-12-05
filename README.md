# CS 465 Module Six: Travlr Getaways

The project now has an Angular admin application for managing trips. The Express public website still renders its Handlebars pages using trip data from the API. The admin application uses the same API, so changes made through the admin screen are also reflected on the public Travel page.

## Running the project

Use Node.js 22 LTS (22.12 or later), MongoDB 5.0 or later, and Chrome. The Angular project uses the 19.2 CLI and Bootstrap 5.3. Start MongoDB before running the Express server.

From the `travlr` folder in VS Code:

```powershell
npm ci
npm test
npm run seed
npm start
```

The seed command is needed for a new database. If the three existing trips are already in the database, skip it to preserve existing changes. The database is `travlr` at `mongodb://127.0.0.1:27017/travlr` by default. The seed command inserts or updates the original three trips by code.

Leave Express running. Open a second terminal in the same project folder:

```powershell
cd app_admin
npm install
npm start
```

The first install creates `app_admin/package-lock.json`. Keep it in the project for subsequent installs. The local Angular CLI serves the admin application at http://localhost:4200/. The public Travel page is at http://localhost:3000/travel. Angular proxies `/api` and `/images` requests to Express through `proxy.conf.json`. If the Express port changes, update the proxy target and the public website link.

## Module Six changes

- `app_admin/src/app/models/trip.ts` defines the Trip class with the same fields used by MongoDB.
- `trip-listing` retrieves trips through the data service and displays a card for each record.
- `trip-card` displays each trip and provides Edit and Delete controls.
- `add-trip` and `edit-trip` use the same form component. The edit form loads the existing record by code.
- `trip-data.service.ts` handles HTTP GET, POST, PUT, and DELETE requests.
- `app_api/controllers/trips.js` and `app_api/routes/index.js` support adding, updating, and deleting trips. The API checks required fields and returns JSON responses.

The existing trip code serves as the identifier, so it is read-only on the edit screen. The schema has a unique index on trip codes. The original three trip records, website styles, and images are retained.

## API routes

| Method | Endpoint | Success response |
| --- | --- | --- |
| GET | `/api/trips` | Trip list (200) |
| GET | `/api/trips/:tripCode` | Selected trip (200) |
| POST | `/api/trips` | New trip (201) |
| PUT | `/api/trips/:tripCode` | Updated trip (200) |
| DELETE | `/api/trips/:tripCode` | Deletion message (200) |

Missing trips return 404, invalid trip data returns 400, and duplicate trip codes return 409. Both the add and update requests use the fields code, name, length, start, resort, perPerson, image, description, and description2.

## Testing

From the root project folder, `npm test` checks the Express website and API with mock trip records. From `app_admin`, run the following commands in a separate terminal after installing dependencies:

```powershell
npm run build
npm test
```

The Angular tests use mock trips to check the card, listing, form, add/edit components, and HTTP methods. The test command uses ChromeHeadless.

With Express and MongoDB running, import `postman/Travlr.postman_collection.json` into Postman. Run the requests in order using the default base URL `http://localhost:3000`. The collection includes the original GET requests and a CRUD test that creates, updates, and deletes a temporary trip (`PMTEST006`). If a previous test run was interrupted, delete that temporary trip before running the collection again. The original seed trips are not modified by the CRUD requests.

## Source material

The original Travlr website assets were provided with the course. The contact form remains a demonstration and does not send messages. The admin application is intended for local development; authentication is not included in this module.
