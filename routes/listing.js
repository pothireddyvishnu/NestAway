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
const ExpressError = require("../utils/ExpressError.js");
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 12 },
    fileFilter(req, file, callback) {
        if (!file.mimetype.startsWith("image/")) {
            return callback(new ExpressError(400, "Choose a valid image file."));
        }
        callback(null, true);
    },
});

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
