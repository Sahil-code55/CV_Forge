## MongoDB `$or`

**File** · [auth.controller.js](src/controllers/auth.controller.js)

```js
const isUserAlreadyExist = await userModel.findOne({
    $or: [{ username }, { email }]
});
```

- `$or` matches if the username, email, or both match.
- `findOne()` returns one matching user or `null`.

**Purpose** · Check whether the username or email is already taken before registration.

===================//========================

## bcrypt · Hash the password

**File** · [auth.controller.js](src/controllers/auth.controller.js)

```js
const hash = await bcrypt.hash(password, 10);
```

- `10` is the cost factor. Higher values take more time to compute.
- bcrypt generates a random salt and includes it in the hash.

**Purpose** · Store a hash instead of the original password.

===================//========================

## JWT · Sign a token

**File** · [auth.controller.js](src/controllers/auth.controller.js)

```js
const token = jwt.sign(
    { id: newUser._id, username: newUser.username },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
);
```

- The token carries the user ID and username. It expires after one day.
- `JWT_SECRET` signs the token. The payload remains readable.

**Purpose** · Let the server verify the user's identity on later requests.

===================//========================

## Express · Set a cookie

**File** · [auth.controller.js](src/controllers/auth.controller.js)

```js
res.cookie("token", token);
```

- Adds a `Set-Cookie` header to the response. The browser can send it back on later requests.

**Purpose** · Give the browser the token. The JWT expiry and cookie lifetime are separate.

===================//========================

## JWT · Token blacklisting

**File** · [blacklist.model.js](src/controllers/blacklist.model.js)

**Example** · On logout, save the token. On later requests, check it before granting access.

```js
// Logout
await tokenBlacklistModel.create({ token });

// Protected route middleware
if (await tokenBlacklistModel.exists({ token })) {
    return res.status(401).json({ message: "Token revoked" });
}
```

- Clearing the cookie leaves any copied JWT usable until it expires.
- Logout includes a blacklist write. The auth middleware still needs to check the blacklist.

**Purpose** · Block reuse of a logged-out token even before it expires.

===================//========================

## Express · Middleware order

**File** · [app.js](src/app.js)

```js
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);
```

- Middleware runs in the order you register it.
- `express.json()` reads JSON into `req.body`. `cookieParser()` reads cookies into `req.cookies`.

**Purpose** · Make `req.cookies.token` available before the auth routes run.

===================//========================

## Auth middleware · When to call `next()`

**Files** · [auth.routes.js](src/routes/auth.routes.js) → [auth.middleware.js](src/Middleware/auth.middleware.js) → [auth.controller.js](src/controllers/auth.controller.js)

```js
authRouter.get("/get-me", authUserMiddleware, authController.getMeController);
```

- Missing, invalid or expired token → return `401` and stop.
- Valid token → run these lines inside the middleware's `try` block.

```js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded;
next();
```

- `req.user` holds the JWT payload. The controller uses `req.user.id` to fetch the user from MongoDB.
- `next()` passes control to the next handler. Without a response or `next()`, the request hangs.

**Purpose** · Protect `GET /api/auth/get-me` while keeping login and registration public.

===================//========================
