const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const {
    validateReview,
    isLoggedIn,
    isReviewAuthor,
    isValidObjectId,
} = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");

// Reviews - Post Route
router.post(
    "/",
    isLoggedIn,
    isValidObjectId(),
    validateReview,
    wrapAsync(reviewController.createReview)
);

// Review - Delete Route
router.delete(
    "/:reviewId",
    isLoggedIn,
    isValidObjectId(),
    isValidObjectId("reviewId"),
    wrapAsync(isReviewAuthor),
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;
