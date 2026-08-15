const express = require("express");
const router = express.Router();

const WrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");

const { saveRedirectUrl } = require("../middlewares.js");

const userController = require("../controllers/users.js");

//signup
router.get("/signup", userController.renderSignupForm);

router.post("/signup", WrapAsync(userController.signup));

//login
router.get("/login", userController.renderLoginForm);

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.login,
);

//logout
router.get("/logout", userController.logout);

module.exports = router;
