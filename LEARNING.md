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

