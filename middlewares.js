const ExpressError = require("./utils/ExpressError");
const { listingSchema, reviewSchema } = require("./schema");
const Listing = require("./models/listing");
const Review = require("./models/review");
const {cloudinary} = require("./cloudConfig")

//middleware for authenticated user check
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    //for redirecting to the page user was trying to access before login
    req.session.redirectUrl = req.originalUrl;

    req.flash("error", "you must be logged in to perform this action");
    return res.redirect("/login");
  }
  next();
};

//saving the redirect url in response locals for redirecting after login
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
    delete req.session.redirectUrl;
  }
  next();
};

//Listing validate function
module.exports.validateListing = async (req, res, next) => {
  if (!req.body) {
    throw new ExpressError(400, "Request body is missing");
  }
  const { error } = listingSchema.validate(req.body);
  if (error) {

    if (req.file) {
      await cloudinary.uploader.destroy(req.file.filename);
    }

    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

//Review validating function
module.exports.validateReview = (req, res, next) => {
  if (!req.body) {
    throw new ExpressError(400, "Request body is missing");
  }
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

//middleware to check if the user is the owner of the listing
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing.owner._id.equals(req.user._id)) {
    req.flash("error", "Access denied! You are not the owner of this listing");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

//middleware to check if the user is the author of the review
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id , reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review.author._id.equals(req.user._id)) {
    req.flash("error", "Access denied! You are not the author of this review");
    return res.redirect(`/listings/${id}`);
  }
  next();
};