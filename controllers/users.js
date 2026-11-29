const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");
const Joi = require("joi");

const signupSchema = Joi.object({
    username: Joi.string().trim().min(2).max(80).required(),
    email: Joi.string().trim().email({ tlds: { allow: false } }).max(254).required(),
    password: Joi.string().min(8).max(128).required(),
    confirmPassword: Joi.string().valid(Joi.ref("password")).required().messages({
        "any.only": "Passwords must match.",
    }),
});

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        const { value, error } = signupSchema.validate(req.body);
        if (error) {
            req.flash("error", error.details[0].message);
            return res.redirect("/signup");
        }
        const { username, email, password } = value;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to NestAway");
            res.redirect("/listings");
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
    req.flash("success", "Welcome back to NestAway!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};

module.exports.bookListing = async (req, res) => {
    const userId = req.user._id;
    const listingId = req.params.listingId;
    const listing = await Listing.findById(listingId).select("owner").lean();
    if (!listing) throw new ExpressError(404, "Listing not found.");
    if (listing.owner?.equals(userId)) throw new ExpressError(403, "You cannot book your own listing.");
    const booking = await User.updateOne({ _id: userId }, { $addToSet: { bookings: listingId } });
    if (booking.modifiedCount) req.flash("success", "Listing booked successfully!");
    else req.flash("error", "You have already booked this listing.");
    res.redirect("/cart");
};

module.exports.viewCart = async (req, res) => {
    const user = await User.findById(req.user._id).populate("bookings");
    res.render("users/cart.ejs", { bookings: user.bookings });
};

module.exports.cancelBooking = async (req, res) => {
    const userId = req.user._id;
    const listingId = req.params.listingId;
    await User.findByIdAndUpdate(userId, { $pull: { bookings: listingId } });
    req.flash("success", "Booking cancelled.");
    res.redirect("/cart");
};

module.exports.viewAccount = async (req, res) => {
    const fields = "title image price location country";
    const [bookings, hostedListings, reviews] = await Promise.all([
        Listing.find({ _id: { $in: req.user.bookings || [] } }).select(fields).lean(),
        Listing.find({ owner: req.user._id }).select(fields).lean(),
        Review.find({ author: req.user._id }).sort({ createdAt: -1 }).select("comment rating createdAt").lean(),
    ]);
    const reviewedListings = reviews.length
        ? await Listing.find({ reviews: { $in: reviews.map(review => review._id) } })
            .select("title location country image.url reviews").lean()
        : [];
    const listingByReview = new Map();
    for (const listing of reviewedListings) {
        for (const reviewId of listing.reviews) listingByReview.set(reviewId.toString(), listing);
    }
    const myReviews = reviews.map(review => ({ ...review, listing: listingByReview.get(review._id.toString()) }));
    res.render("users/account.ejs", { bookings, hostedListings, myReviews });
};
