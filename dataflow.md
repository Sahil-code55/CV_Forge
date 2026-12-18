# CV_Forge data flow

**Startup** · [server.js](server.js) loads `.env`, starts the [MongoDB connection](src/config/database.js) and listens on `PORT` or `3000` without waiting for MongoDB.

**Request path** · [app.js](src/app.js) parses JSON and cookies → [auth.routes.js](src/routes/auth.routes.js) matches `/api/auth` → [auth.controller.js](src/controllers/auth.controller.js) handles the request. Only `/get-me` runs [auth.middleware.js](src/Middleware/auth.middleware.js) first.

## Register and login

```mermaid
flowchart TD
    R["POST /api/auth/register"] --> A{"Username, email and password present?"}

    A -->|No| B["400 · Missing fields"]

    A -->|Yes| C{"Username or email taken?"}

    C -->|Yes| D["400 · User already exists"]

    C -->|No| E["bcrypt.hash → userModel.create saves user in MongoDB"]

    L["POST /api/auth/login"] --> G{"Email and password present?"}

    G -->|No| H["400 · Missing fields"]

    G -->|Yes| I{"User found by email?"}

    I -->|No| J["400 · Invalid email or password"]

    I -->|Yes| K{"bcrypt.compare · Password matches?"}

    K -->|No| M["400 · Invalid password"]

    K -->|Yes| N["Sign a one-day JWT and set the token cookie"]

    E --> N

    N -->|Register| O["201 · Registered"]

    N -->|Login| P["200 · Logged in"]
```

**User details** · Register, login and get-me return ID, username and email from [user.model.js](src/models/user.model.js).

## Get current user and logout

```mermaid
flowchart TD
    A["GET /api/auth/get-me"] --> B{"Token cookie present and JWT valid?"}

    B -->|No| C["401 · Missing, invalid or expired token"]

    B -->|Yes| D["Set req.user from JWT → next()"]

    D --> E{"findById finds req.user.id?"}

    E -->|Yes| F["200 · Return user details"]

    E -->|No| G["500 · Controller reads a missing user"]

    H["POST /api/auth/logout"] --> I{"Token cookie present?"}

    I -->|No| J["No response · Request hangs"]

    I -->|Yes| K["Save token in MongoDB blacklist"]

    K --> L["Clear token cookie → 200 · Logged out"]
```

**Next steps**

1. Check the [blacklist](src/controllers/blacklist.model.js) before `next()`. A copied token still works after logout until it expires.
2. Return a response when logout receives no cookie.
3. Handle a missing user before reading `user._id` in `getMeController`.
