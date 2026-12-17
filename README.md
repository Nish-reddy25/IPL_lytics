# IPLytics — IPL Match and Player Performance Analytics

A frontend prototype for the DB Skills project. It includes dashboard, team analytics, player analytics, venue insights, toss impact, match explorer and team comparison pages.

## Run in VS Code (Node.js + npm)

1. Install **Node.js LTS** from https://nodejs.org/ if it is not already installed.
2. Extract this project ZIP.
3. Open the extracted `IPLytics_Frontend` folder in VS Code (`File → Open Folder`).
4. Open the VS Code terminal (`Terminal → New Terminal`).
5. Run:

   ```bash
   npm install
   npm start
   ```

6. Open the local URL printed in the terminal (normally `http://localhost:5173`).
7. To stop the server, press `Ctrl + C` in the terminal.

## Other commands

- `npm run dev` — start the development server.
- `npm run build` — create a production build in `dist/`.
- `npm run preview` — preview the production build.

## Visual design update

- The dashboard uses a neutral charcoal / stadium-style base instead of one flat blue background.
- Franchise colors are used as accents across the championship leaderboard, team cards and analytics.
- Chennai Super Kings has a bold yellow leaderboard row; the other franchises use their own color accents.
- The IPLytics sidebar mark is a custom cricket-inspired logo made with CSS, so it does not need an external logo image.

## Important project notes

- This is the frontend prototype with illustrative demo match/player/venue/toss metrics. Do not present these sample metrics as verified IPL statistics.
- The Cricsheet dataset and backend API must be connected by the team before the analytics become data-backed. Keep the dataset coverage and source visible in the final project documentation.
- Championship history is maintained separately from the illustrative match analytics.
- Chart.js and Google Fonts are currently loaded from public CDNs, and team logos/trophy artwork use external image URLs. Internet access is needed for those assets.
- A login page is not required for a public IPL analytics dashboard. Add authentication only if the team later introduces private user accounts or admin-only dataset management.


### Franchise coverage
The championship leaderboard and team directory list all 10 current IPL franchises, including Delhi Capitals, Punjab Kings and Lucknow Super Giants with 0 titles where applicable. Former franchise Deccan Chargers is not counted among the current 10.
