# CV_Forge

Resume builder and checker · [View data flow](dataflow.md)

## Run locally

1. Run `npm ci` to install project dependencies.
2. Set `MONGO_URI` in `.env`. The default port is `3000`.
3. Run `node server.js` or `npm run dev` with Nodemon installed.

## Package reference

| Package | Install command | What it does |
| ---          | ---                | --- |
| express      |`npm i express`     |Handles HTTP requests and routes   |
| dotenv       |`npm i dotenv`      |Loads settings from `.env`         |
| mongoose     |`npm i mongoose`    |Connects to MongoDB & define model |
| nodemon      |`npm i -g nodemon`  |Restart the server when file change|
| bcrypt       |`npm i bcrypt`      |Hashes and checks passwords        |
| jsonwebtoken |`npm i jsonwebtoken`|Creates and verifies login token   |
|cookie-parser|`npm i cookie-parser`| Reads cookies from requests       |

The last three packages are installed but unused so far.













<!-----improvement by ourself -->
Token blacklisting by redis  currently done by mongodb