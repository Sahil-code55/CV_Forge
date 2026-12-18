 // both way is correct but this is the old way of importing modules in nodejs
//  const express from "express"; or
const {Router} = require("express");
const authController = require("../controllers/auth.controller");
const authUserMiddleware = require("../Middleware/auth.middleware");

const authRouter = Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
authRouter.post("/register",authController.registerUserController);

/**
 * @route POST /api/auth/login
 * @desc Login a user
 * @access Public
 */
authRouter.post("/login",authController.loginUserController);

/**
 * @route POST /api/auth/logout
 * @desc clear the token from the cookie and add it to the blacklist
 * @access Public
 */
authRouter.post("/logout",authController.logoutUserController);

/**
 * @route GET /api/auth/get-me
 * @desc Get the current logged-in user's information
 * @access Private
 */
authRouter.get("/get-me",authUserMiddleware,authController.getMeController);


module.exports = authRouter;
