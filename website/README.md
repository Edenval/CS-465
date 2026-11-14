# CS 465 Module Three: Travlr Getaways

This version of Travlr Getaways builds on the Module Two Express website. The site still uses the original CSS and images, but the Travel page now gets its trip descriptions from `data/trips.json` instead of storing them in the HTML.

## How to run it

Open the `travlr` folder in VS Code. With Node.js installed, run:

```powershell
npm ci
npm start
```

Open **http://localhost:3000/** in a browser. Select **Travel**, or visit **http://localhost:3000/travel**, to see the three reef destinations. To stop the server, press Ctrl+C in the terminal.

To run the automated checks, use:

```powershell
npm test
```

## Module Three changes

- `data/trips.json` contains the image, name, and two description paragraphs for each of the three reef trips. I also updated the descriptions to include the trip names..
- `app_server/models/trips.js` uses Node's `fs.readFileSync()` to read and parse the JSON file. It reads the file when the Travel page requests the list instead of using hardcoded HTML data.
- `app_server/controllers/travel.js` asks the model for the trips and passes the array to the Handlebars view.
- `app_server/views/travel.hbs` uses `{{#each trips}}` to display the list.
- `app_server/views/partials/trip.hbs` defines the markup for a single trip. The shared header, footer, and layout remain in their own templates.
- `test/website.test.js` checks the page routes, layout, image and stylesheet files, and the content rendered from `trips.json`.

The website reads the trip information directly from the JSON file for now. The database will be added in a later module.

## Project structure

| Location | Purpose |
| --- | --- |
| `app.js` | Express and Handlebars setup, navigation, and route registration |
| `app_server/routes/` | Maps URLs to controller functions |
| `app_server/controllers/` | Chooses views and provides data for rendering |
| `app_server/models/trips.js` | Reads the travel data from the JSON file |
| `app_server/views/` | Handlebars page templates, layout, and partials |
| `data/trips.json` | The trip data displayed on the Travel page |
| `public/` | Original stylesheet and images |
| `test/` | Automated website checks |

The other six pages still work through their MVC routes. The contact form is a demonstration only and does not send messages. Booking, authentication, and database storage are not part of Module Three.

## GitHub branch for Module Three

Do this in **your existing Git repository**, not in the downloaded ZIP. If `module3` does not exist yet, create it from your completed Module Two branch:

```powershell
git switch module2
git switch -c module3
```

Copy the updated files from this ZIP into the existing `travlr` project folder (keep the existing `.git` folder). Then, after checking the site and tests:

```powershell
git add .
git commit -m "Complete Module Three JSON templates"
git push -u origin module3
```

If the `module3` branch already exists, switch to it with `git switch module3` instead of creating it again.

## Source material

The original Travlr Getaways HTML assets and design were provided for the course. The original CSS/image assets are retained in this version.
