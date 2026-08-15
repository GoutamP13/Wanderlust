const User = require("../models/user.js");

//signup Form 
module.exports.renderSignupForm = (req, res) => {
  res.render("../views/users/signup.ejs");
};

//signup
module.exports.signup = async (req, res , next) => {
  try {
    let { username, email, password } = req.body;
    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);
    // console.log(registeredUser);

    //auto login after signup
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Successfully signed up!");
      res.redirect("/listings");
    });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/signup");
  }
};

//login form
module.exports.renderLoginForm = (req, res) => {
  res.render("../views/users/login.ejs");
};

//login
module.exports.login = async (req, res) => {
  req.flash("success", "Welcome back!");
  let redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};

//logout
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "Successfully logged out!");
    res.redirect("/listings");
  });
};


