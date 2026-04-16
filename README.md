# Assignment 5 - College Travel Agency Website

This is a simple functional college travel agency website built with Node.js, Express, EJS, and a JSON-based NoSQL-style dataset.

## Features

- Home page with featured travel packages
- Package listing page with category filtering
- Package detail page
- Booking form for college trip requests
- Booking requests stored in `data/bookings.json`
- Admin-style page to view saved booking requests

## Tech Stack

- Node.js
- Express.js
- EJS
- JSON document dataset

## Project Structure

- `server.js`
- `data/packages.json`
- `data/bookings.json`
- `views/`
- `public/styles.css`

## Run

1. Open a terminal in this folder.
2. Run `npm install` if dependencies are not already available.
3. Run `npm start`.
4. Open `http://localhost:5050`.

## Notes

MongoDB is not required for this version because the assignment works with a lightweight JSON document store. If needed, the booking storage can later be replaced with MongoDB.
