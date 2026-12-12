# CS 465 Module Seven: Travlr Getaways

The public Travlr website and Angular trip management application use the same Express API and MongoDB database. This module adds login authentication to the admin application. Customers can still browse the public Travel page, but only authenticated administrators can add, edit or delete trips.

## Run the project

Use Node.js 22.12 or newer, MongoDB 5.0 or newer, Postman and Chrome. Start MongoDB before running the server. From the root `travlr` folder:

```powershell
npm ci
npm run setup:auth
npm test
npm run seed
npm start
```

`setup:auth` generates a random signing secret and registration key in `.env` if they do not exist. Do not commit or submit `.env`. The seed command is only needed for a new database. Skip it if your trips are already present. MongoDB defaults to `mongodb://127.0.0.1:27017/travlr`.

Leave Express running. Open another terminal in the same project and run:

```powershell
cd app_admin
npm ci
npm start
```

Admin: http://localhost:4200/  
Public Travel page: http://localhost:3000/travel

The Angular proxy forwards `/api` and `/images` to Express on port 3000.

## Security changes

- The User model stores the administrator's name, email, salt and password hash in the `users` collection. Passwords are hashed with scrypt and a random salt.
- The registration endpoint requires a private setup key. The login endpoint checks credentials and returns a signed JWT with a one-hour expiration.
- The Express middleware verifies the token signature, issuer, audience, role and expiration before processing trip writes. GET requests remain public.
- The Angular login form submits credentials to the API. The authentication service keeps the token in session storage, clears it on logout or expiration and supplies it to the HTTP interceptor. The interceptor sends the bearer token with trip writes.
- Angular guards redirect guests to the login page instead of displaying the trip listing, add form or edit form. The API still checks write permissions independently of the client.

## API routes

| Method | Endpoint | Access | Success |
| --- | --- | --- | --- |
| GET | `/api/trips` | Public | 200 |
| GET | `/api/trips/:tripCode` | Public | 200 |
| POST | `/api/register` | Setup key | 201, JWT |
| POST | `/api/login` | Credentials | 200, JWT |
| POST | `/api/trips` | Admin JWT | 201 |
| PUT | `/api/trips/:tripCode` | Admin JWT | 200 |
| DELETE | `/api/trips/:tripCode` | Admin JWT | 200 |

Missing or invalid write tokens return 401. An incorrect password returns 401, missing registration key returns 403, invalid input returns 400, duplicate email or trip code returns 409, and missing trips return 404.

## Testing with Postman

Import `postman/Travlr.postman_collection.json`. Set the collection's local `registrationKey` value to the `REGISTRATION_KEY` from `.env` and set `adminPassword` to a private test password between 12 and 128 characters (not your actual password). The default test email is `module7@example.test`. Choose a new test email for a repeated full collection run. Do not share or export populated credential variables.

Run the collection in order. It creates an admin, tests invalid and valid logins, rejects unauthorized trip writes, then uses the login token to create, read, update and delete a temporary trip (`PMTEST007`). The token is cleared from collection variables at the end. If a run stops before cleanup, sign in and remove only the temporary test trip before repeating. The original trips are not modified. Registration is required only once per account; afterward the same email and password work in the Angular login form.

## Browser testing

1. Open the admin URL in a new private window. Confirm that the login page appears and the trip controls are absent.
2. Try `/add-trip` and `/edit-trip/GALE001` while logged out. Both should return to login.
3. Enter the test account email with an incorrect password of at least 12 characters. Confirm the error message and that login is still required.
4. Sign in with the registered test account. Confirm the listing loads and Add Trip, Edit and Delete are available.
5. Add a temporary trip, edit its name, reload the listing, check that the change persisted, and delete the temporary trip. Check the public Travel page before deleting to confirm it uses the same data.
6. Log out and confirm the admin controls are no longer available. The public website should still work.

The root `npm test` runs public site, trip CRUD and authentication tests against mock data, as well as token and password tests. To check the Angular build and run its unit tests, run `npm run build` and `npm test` from `app_admin`. Angular tests use ChromeHeadless.

## Local development scope

The course-provided website assets, trip data and previous module features are retained. The contact form is a demonstration. The security implementation is intended for local coursework. Deployment would require HTTPS, login rate limiting, a reviewed JWT library, stronger session handling and a process for revoking active tokens. Do not use real credentials or expose the setup key publicly.
