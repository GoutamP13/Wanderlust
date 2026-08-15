const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync");

const { validateReview , isLoggedIn , isReviewAuthor } = require("../middlewares.js");

const reviewController = require("../controllers/reviews.js")

//reviews
//post review route
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync( reviewController.createReview ),
);

//delete review route
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync( reviewController.destroyReview ),
);

module.exports = router;
