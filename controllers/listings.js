const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing");
const { cloudinary } = require("../cloudConfig.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

function searchText(value) {
    return typeof value === "string" ? value.trim().slice(0, 120) : "";
}

function searchMatches(text) {
    const literal = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return ["title", "location", "country"].map(field => ({
        [field]: { $regex: literal, $options: "i" },
    }));
}

module.exports.index = async (req, res) => {
    const category = searchText(req.query.category);
    const search = searchText(req.query.search);
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.$or = searchMatches(search);
    const listings = await Listing.find(filter).populate("reviews", "rating -_id").lean();
    const allListings = listings.map(({ reviews, ...listing }) => {
        const ratings = (reviews || []).map(review => review.rating).filter(Number.isFinite);
        return {
            ...listing,
            reviewCount: ratings.length,
            averageRating: ratings.length
                ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
                : null,
        };
    });
    res.render("listings/index.ejs", { allListings, category, search });
};

module.exports.suggest = async (req, res) => {
    const search = searchText(req.query.q);
    if (search.length < 2) return res.json([]);
    const listings = await Listing.find({ $or: searchMatches(search) })
        .select("title location country -_id").limit(20).lean();
    const needle = search.toLowerCase();
    const values = listings.flatMap(({ title, location, country }) => [location, title, country]);
    const matches = values.filter(value => value?.toLowerCase().includes(needle));
    const unique = new Map(matches.map(value => [value.toLowerCase(), value]));
    const suggestions = [...unique.values()].sort((a, b) =>
        Number(b.toLowerCase().startsWith(needle)) - Number(a.toLowerCase().startsWith(needle)));
    res.json(suggestions.slice(0, 7));
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
                select: "username",
            },
        })
        .populate("owner", "username");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

async function resolveMapLocation({ location, country }, mapPin) {
    if (mapPin?.trim()) {
        const parts = mapPin.split(",").map(part => part.trim());
        const [latitude, longitude] = parts.map(Number);
        if (parts.length !== 2 || parts.some(part => !part)
            || !Number.isFinite(latitude) || !Number.isFinite(longitude)
            || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
            throw new ExpressError(400, "Enter valid map coordinates as latitude, longitude.");
        }
        return { geometry: { type: "Point", coordinates: [longitude, latitude] }, preciseMapPin: true };
    }
    const response = await geocodingClient.forwardGeocode({
        query: [location, country].join(", "),
        limit: 1,
    }).send();
    const geometry = response.body.features[0]?.geometry;
    if (!geometry) throw new ExpressError(400, "Location not found. Enter a more specific address or a map pin.");
    return { geometry, preciseMapPin: false };
}

module.exports.createListing = async (req, res) => {
    const { mapPin, ...details } = req.body.listing;
    const mapLocation = await resolveMapLocation(details, mapPin);
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing({ ...details, ...mapLocation });
    newListing.owner = req.user._id;
    newListing.image = { url, filename };


    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const { mapPin, ...details } = req.body.listing;
    const listing = await Listing.findById(id);
    const locationChanged = listing.location !== details.location || listing.country !== details.country;
    if (mapPin?.trim() || locationChanged || listing.geometry?.coordinates?.length !== 2) {
        listing.set(await resolveMapLocation(details, mapPin));
    }
    listing.set(details);

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }
    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

async function deleteListingImage(listing) {
    const { filename, url } = listing.image || {};
    const cloudName = cloudinary.config().cloud_name;
    if (!filename || !url || !cloudName) return;

    let imageUrl;
    try {
        imageUrl = new URL(url);
    } catch {
        return;
    }
    const uploadPath = `/${cloudName}/image/upload/`;
    if (imageUrl.hostname !== "res.cloudinary.com" || !imageUrl.pathname.startsWith(uploadPath)) return;

    const assetPath = imageUrl.pathname.slice(uploadPath.length);
    const publicIdPath = filename.split("/").map(encodeURIComponent).join("/");
    const pathWithoutExtension = assetPath.replace(/\.[a-z0-9]+$/i, "");
    const matches = path => path === publicIdPath || path.endsWith("/" + publicIdPath);
    if (!matches(assetPath) && !matches(pathWithoutExtension)) return;

    const shared = await Listing.exists({
        _id: { $ne: listing._id },
        $or: [{ "image.filename": filename }, { "image.url": url }],
    });
    if (shared) return;

    try {
        const { result } = await cloudinary.uploader.destroy(filename, {
            resource_type: "image",
            invalidate: true,
        });
        if (result === "ok" || result === "not found") return;
    } catch (error) {
        console.error("[listing image] Cloudinary deletion failed:", error.message);
    }
    throw new ExpressError(502, "The listing photo could not be removed. Please try again.");
}

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).select("image").lean();
    if (!listing) throw new ExpressError(404, "Listing not found.");

    await deleteListingImage(listing);
    const deleted = await Listing.findOneAndDelete({
        _id: id,
        "image.url": listing.image?.url ?? null,
    });
    if (!deleted) throw new ExpressError(409, "The listing changed. Refresh the page and try again.");
    req.flash("success", "Listing Deleted!");
    res.redirect(req.body.returnTo === "account" ? "/account#account-hosting" : "/listings");
};
