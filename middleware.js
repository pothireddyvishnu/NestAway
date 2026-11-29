const Listing = require("./models/listing");
const Review = require("./models/review");
const { listingSchema, reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const mongoose = require("mongoose");

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        if (req.method === "GET" && req.originalUrl.startsWith("/") && !req.originalUrl.startsWith("//")
            && !req.originalUrl.includes("\\")) {
            req.session.redirectUrl = req.originalUrl;
        }
        req.flash("error", "Please log in to continue.");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) return next(new ExpressError(404, "Listing not found."));
    if (!listing.owner?.equals(req.user._id)) {
        req.flash("error", "You are not owner of this Listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

// Validate Schema Middleware
module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    const [review, listing] = await Promise.all([
        Review.findById(reviewId),
        Listing.exists({ _id: id, reviews: reviewId }),
    ]);
    if (!review || !listing) return next(new ExpressError(404, "Review not found."));
    if (!review.author?.equals(req.user._id)) {
        req.flash("error", "You are not author of this Review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.isValidObjectId = (param = "id") => (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params[param])) {
        return next(new ExpressError(404, "Page Not Found!"));
    }
    next();
};


// Reject browser requests from other sites before handling any account changes.
module.exports.requireSameOrigin = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const fetchSite = req.get("Sec-Fetch-Site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
        return next(new ExpressError(403, "This request must come from NestAway."));
    }
    const origin = req.get("Origin");
    if (origin) {
        const expectedOrigin = `${req.protocol}://${req.get("host")}`;
        if (origin !== expectedOrigin) {
            return next(new ExpressError(403, "This request must come from NestAway."));
        }
    }
    next();
};
