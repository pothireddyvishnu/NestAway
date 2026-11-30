# NestAway

[Open the live NestAway app](https://nestaway-p167.onrender.com)

NestAway is a full-stack web app for discovering, hosting, and booking stays. Browse by category, search by destination, or sign in to publish a listing, save a booking, and write a review. The app is rendered on the server and works with a responsive layout for desktop and mobile.

## Features

- **Explore stays.** Browse ten categories, see live search suggestions, and compare nightly prices and review ratings. The GST toggle shows an illustrative tax-inclusive price.
- **Host a stay.** Create and manage your listings, upload a cover photo, and optionally enter exact map coordinates. Deleting a listing also removes its Cloudinary image when the image belongs to the app and is not shared by another listing.
- **View locations.** See the listing on a Mapbox map and open directions in Google Maps. Listings without an exact pin use the listed destination for directions.
- **Manage your account.** Sign up or sign in to see your bookings, hosted listings, and reviews in one place.
- **Manage permissions.** The server checks listing ownership and review authorship before allowing changes. The UI asks for confirmation before deleting a listing or review, or cancelling a booking.

Bookings are records in the app. NestAway does not process payments or confirm real reservations.

## Tech stack

| Area | Technology |
| --- | --- |
| Server | Node.js, Express |
| Views | EJS, ejs-mate, Bootstrap, CSS, vanilla JavaScript |
| Database | MongoDB, Mongoose |
| Authentication | Passport Local, express-session, connect-mongo |
| Uploads | Multer, Cloudinary |
| Maps | Mapbox and Google Maps directions links |

## Run locally

1. Install Node.js **26.13.1** and npm. Use a MongoDB database, a Cloudinary account, and a Mapbox access token.
2. Clone the repository and install dependencies.

   ```bash
   git clone https://github.com/pothireddyvishnu/NestAway.git
   cd NestAway
   npm ci
   ```

3. Create a `.env` file in the project root using these names. Replace the placeholders with your own credentials.

   ```dotenv
   ATLASDB_URL=mongodb://127.0.0.1:27017/nestaway
   SECRET=replace-with-a-long-random-secret
   CLOUD_NAME=your-cloudinary-cloud-name
   CLOUD_API_KEY=your-cloudinary-api-key
   CLOUD_API_SECRET=your-cloudinary-api-secret
   MAP_TOKEN=your-mapbox-public-access-token
   ```

   Use your Atlas connection string for `ATLASDB_URL` if you are using MongoDB Atlas. The app uses the same database for application data and sessions. Generate a random `SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Use a browser-safe Mapbox token because the map page sends it to the browser. Keep `.env` out of Git.

4. Start the app and open [http://localhost:8080](http://localhost:8080).

   ```bash
   npm start
   ```

A new database starts empty. Create an account and choose **NestAway your home** to publish your first listing. Demo listings, accounts, and sample reviews in an existing database are separate from the repository. The legacy `init/index.js` script deletes existing listings in its target database and is not part of the setup.

## Project structure

| Folder | What belongs there |
| --- | --- |
| `routes/` | URL endpoints and access rules |
| `controllers/` | Request handlers for listings, reviews, accounts, and bookings |
| `models/` | MongoDB schemas and database hooks |
| `views/` | EJS pages, layouts, and shared components |
| `public/css/` | Shared and page-specific styles |
| `public/js/` | Browser interactions for navigation, search, maps, and forms |
| `utils/` | Shared error and async helpers |
| `init/` | Legacy seed script and example listing data |

<details>
<summary>Full folder tree</summary>

```text
NestAway/
├── app.js
├── cloudConfig.js
├── middleware.js
├── schema.js
├── package.json
├── package-lock.json
├── README.md
├── controllers/
│   ├── listings.js
│   ├── reviews.js
│   └── users.js
├── init/
│   ├── data.js
│   └── index.js
├── models/
│   ├── listing.js
│   ├── review.js
│   └── user.js
├── routes/
│   ├── listing.js
│   ├── review.js
│   └── user.js
├── public/
│   ├── css/
│   │   ├── account.css
│   │   ├── auth.css
│   │   ├── explore.css
│   │   ├── home.css
│   │   ├── host.css
│   │   ├── listing-cards.css
│   │   ├── listing-detail.css
│   │   ├── navbar.css
│   │   ├── rating.css
│   │   └── style.css
│   └── js/
│       ├── confirm-action.js
│       ├── login.js
│       ├── map.js
│       ├── navbar.js
│       ├── script.js
│       ├── search-suggestions.js
│       └── signup.js
├── utils/
│   ├── ExpressError.js
│   └── wrapAsync.js
└── views/
    ├── error.ejs
    ├── home.ejs
    ├── includes/
    │   ├── flash.ejs
    │   ├── footer.ejs
    │   └── navbar.ejs
    ├── layouts/
    │   └── boilerplate.ejs
    ├── listings/
    │   ├── edit.ejs
    │   ├── index.ejs
    │   ├── new.ejs
    │   └── show.ejs
    └── users/
        ├── account.ejs
        ├── cart.ejs
        ├── login.ejs
        └── signup.ejs
```

</details>

<details>
<summary>What each file does</summary>

**Project root**

| File | Purpose |
| --- | --- |
| `app.js` | Express entry point, middleware, routes, and sessions |
| `cloudConfig.js` | Cloudinary credentials and upload storage |
| `middleware.js` | Authentication, ownership, and request validation |
| `schema.js` | Joi schemas for listing and review inputs |
| `package.json` | Node version, scripts, and dependencies |
| `package-lock.json` | Pinned dependency versions for npm ci |
| `README.md` | Project overview and local setup |

**controllers/**

| File | Purpose |
| --- | --- |
| `listings.js` | Search, suggestions, and listing management |
| `reviews.js` | Review creation and deletion |
| `users.js` | Signup, login, bookings, and account dashboard |

**init/**

| File | Purpose |
| --- | --- |
| `data.js` | Example listing records |
| `index.js` | Legacy seed script that clears its target listing collection |

**models/**

| File | Purpose |
| --- | --- |
| `listing.js` | Stay data, image credits, map pins, and review references |
| `review.js` | Review text, rating, author, and date |
| `user.js` | User credentials, email, and saved bookings |

**routes/**

| File | Purpose |
| --- | --- |
| `listing.js` | Browse, search, create, edit, and delete listings |
| `review.js` | Create and delete listing reviews |
| `user.js` | Signup, login, logout, bookings, and account access |

**public/css/**

| File | Purpose |
| --- | --- |
| `account.css` | Account dashboard and management cards |
| `auth.css` | Login and signup forms |
| `explore.css` | Explore filters, intro, and rating display |
| `home.css` | Home page layout |
| `host.css` | New listing form |
| `listing-cards.css` | Cards shared by Explore and Bookings |
| `listing-detail.css` | Listing details, reviews, and map layout |
| `navbar.css` | Navigation, mobile menu, and search dropdown |
| `rating.css` | Legacy star-rating styles |
| `style.css` | Shared layout, controls, footer, and GST styles |

**public/js/**

| File | Purpose |
| --- | --- |
| `confirm-action.js` | Confirm or cancel destructive form submissions |
| `login.js` | Login password visibility |
| `map.js` | Mapbox map, pin, and fallback state |
| `navbar.js` | Menu behavior, active links, and header sizing |
| `script.js` | Form validation, GST prices, and flash dismissal |
| `search-suggestions.js` | Search autocomplete and keyboard selection |
| `signup.js` | Password confirmation and visibility |

**utils/**

| File | Purpose |
| --- | --- |
| `ExpressError.js` | HTTP errors with status codes |
| `wrapAsync.js` | Forwards rejected async handlers to Express |

**views/**

| File | Purpose |
| --- | --- |
| `error.ejs` | Error response page |
| `home.ejs` | Home page and category shortcuts |

**views/includes/**

| File | Purpose |
| --- | --- |
| `flash.ejs` | Success and error alerts |
| `footer.ejs` | Site credits and footer links |
| `navbar.ejs` | Shared navigation and search |

**views/layouts/**

| File | Purpose |
| --- | --- |
| `boilerplate.ejs` | Loads shared assets and page-specific styles |

**views/listings/**

| File | Purpose |
| --- | --- |
| `edit.ejs` | Edit an existing listing |
| `index.ejs` | Explore listings and ratings |
| `new.ejs` | Publish a listing |
| `show.ejs` | View a stay, its reviews, and directions |

**views/users/**

| File | Purpose |
| --- | --- |
| `account.ejs` | Profile, bookings, listings, and reviews |
| `cart.ejs` | Saved bookings and cancellation actions |
| `login.ejs` | Sign in |
| `signup.ejs` | Create an account |

</details>

## Manual checks

Start the app with `npm start`. For checks that create or delete records, point `ATLASDB_URL` at a separate test database, use a separate Cloudinary account, and create two test users.

| Area | What to check | Expected result |
| --- | --- | --- |
| Explore | Select a category, type part of a destination, and select a suggestion with the keyboard or by tapping it. | The selected category is highlighted, suggestions appear below the search field, and results match the selected search. |
| Prices and ratings | Toggle GST on and off, then open a rated listing. | The nightly price changes and returns to its original amount. The card's rating and review count match the listing detail page. |
| Map and directions | Open a listing's location section and choose **Directions** or **Navigate me**. | The map shows the saved pin. Google Maps opens in a new tab with the listed destination or exact coordinates. |
| Signup and sessions | Try mismatched passwords at signup, sign in with a valid account, then log out. Try opening `/account` while signed out. | Signup shows a validation error for mismatched passwords. Valid credentials open a session, and signed-out users are redirected to login. |
| Listing permissions | Publish a test listing with a cover photo. Edit it as its owner, then open its edit URL as the second user. | The owner can save changes. The other user is redirected to the listing and cannot edit it. |
| Bookings and reviews | As the second user, book the test listing, submit a review, and open **My account**. Check the listing from both accounts. | The booking and review appear under the second user's account. Only the review author sees its delete control. |
| Confirmations and cleanup | Try deleting a test review, cancelling a test booking, and deleting the test listing. Choose **Cancel** first, then repeat and choose **Confirm**. | **Cancel** preserves the item. **Confirm** removes it, and deleting the listing also removes its unshared Cloudinary photo. |
| Desktop and mobile | Open the navbar, search suggestions, listing cards, and account pages at both widths. | The menu opens without pushing the page down, and controls remain visible and usable at each width. |

The repository does not include an automated test suite. These steps are a checklist for manual verification.

## Author

Built by Vishnu Vardhan Reddy. [Portfolio](https://pothireddyvishnu.me) · [GitHub](https://github.com/pothireddyvishnu) · [LinkedIn](https://www.linkedin.com/in/pothireddyvishnu)
