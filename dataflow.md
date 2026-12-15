# CV_Forge data flow

**Startup** · [server.js](server.js) loads `.env`, starts the [MongoDB connection](src/config/database.js) and listens on `PORT` or `3000` without waiting for MongoDB.

**Request path** · [src/app.js](src/app.js) parses JSON → [auth.routes.js](src/routes/auth.routes.js) matches `/api/auth` routes → [auth.controller.js](src/controllers/auth.controller.js) queries MongoDB through [user.model.js](src/models/user.model.js).

## Register and login

**Current stopping point** · Both paths fail at bcrypt if validation and database checks pass. Dotted arrows show the remaining code.

```mermaid
flowchart TD
    R["POST /api/auth/register"] --> A{"Username, email and password present?"}

    A -->|No| B["400 · Missing fields"]

    A -->|Yes| C{"Username or email taken?"}

    C -->|Yes| D["400 · User already exists"]

    C -->|No| E["bcrypt.hash · Hash password"]

    E -.-> F["Create user in memory · No save yet"]

    L["POST /api/auth/login"] --> G{"Email and password present?"}

    G -->|No| H["400 · Missing fields"]

    G -->|Yes| I{"User found by email?"}

    I -->|No| J["400 · User not found"]

    I -->|Yes| K{"bcrypt.compare · Password matches?"}

    K -. No .-> M["400 · Invalid password"]

    K -. Yes .-> N["Sign a one-day JWT and set the token cookie"]

    F -.-> N

    N -. Register .-> O["201 · User registered successfully"]

    N -. Login .-> P["200 · User logged in successfully"]
```

**Both success responses** · Return the user's ID, username and email.

**Next steps**

1. Import `bcrypt` and `jsonwebtoken` (as `jwt`) in the controller.
2. Add `await newUser.save();` before signing the registration token so the user can log in later.
