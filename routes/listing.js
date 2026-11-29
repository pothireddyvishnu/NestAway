const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {
    isLoggedIn,
    isOwner,
    validateListing,
    isValidObjectId,
} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router
    .route("/")
    // Index Route
    .get(wrapAsync(listingController.index))
    // Create Route
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing)
    );

router.get("/suggestions", wrapAsync(listingController.suggest));

// New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

router
    .route("/:id")
    // Show Route
    .get(isValidObjectId(), wrapAsync(listingController.showListing))
    // Update Route
    .put(
        isLoggedIn,
        isValidObjectId(),
        wrapAsync(isOwner),
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    // Delete Route
    .delete(
        isLoggedIn,
        isValidObjectId(),
        wrapAsync(isOwner),
        wrapAsync(listingController.destroyListing)
    );

// Edit Route
router.get(
    "/:id/edit",
    isLoggedIn,
    isValidObjectId(),
    wrapAsync(isOwner),
    wrapAsync(listingController.renderEditForm)
);

module.exports = router;
