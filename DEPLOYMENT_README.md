# IPLytics integrated deployment package

This package has the Vite frontend at the repository root and the Flask backend in `Backend/`.

## Deploy the website frontend on Render (Static Site)
- Root Directory: leave blank
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

The frontend can display its bundled preview data without a deployed API.

## Backend (separate Render Web Service)
The Flask backend is in `Backend/`. It needs a separately provisioned MySQL database and environment variables from `Backend/.env.example`. Deploying the static frontend does NOT deploy the Flask API or database. Once the backend and database are deployed, configure the frontend API base URL to the backend's public `/api` URL and configure CORS for the frontend domain.

## Important
The supplied project did not include a MySQL database dump or Cricsheet dataset, so this package does not create/populate the live database. Do not commit real passwords or `.env` files.
