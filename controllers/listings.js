//Controller 
const Listing = require("../models/listing");
const axios = require("axios");

// Geocoding helper function using Nominatim
const getCoordinates = async (location, country) => {
    const query = `${location}, ${country}`;
    console.log("Geocoding query:", query);
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9'
            }
        });
        console.log("Nominatim Response:", response.data);
        if (response.data && response.data.length > 0) {
            const { lat, lon } = response.data[0];
            const result = {
                type: 'Point',
                coordinates: [parseFloat(lon), parseFloat(lat)]
            };
            console.log("Geocoding success:", result);
            return result;
        } else {
            console.warn("No results found for query:", query);
        }
    } catch (err) {
        console.error("Geocoding error:", err.message);
    }
    console.log("Falling back to default coordinates (Delhi)");
    return {
        type: 'Point',
        coordinates: [77.2090, 28.6139] // New Delhi as default
    };
};


// module.exports.index = async (req, res) => {
//     const allListings = await Listing.find({});
//     res.render("listings/index.ejs", { allListings });
// };

module.exports.index = async (req, res) => {
    const { category, search } = req.query;
    let filter = {};
    
    if (category) {
        filter.category = category;
    }
    
    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { location: { $regex: search, $options: "i" } },
            { country: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } }
        ];
    }

    const allListings = await Listing.find(filter);
    
    if (allListings.length === 0 && search) {
        req.flash("error", `No listings found for "${search}"`);
        return res.redirect("/listings");
    }
    
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" } }).populate("owner");
    if (!listing) {
        req.flash("error", "Listing Not Found!..");
        res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
};

// module.exports.createListing = async (req, res, next) => {
//     let url = req.file.path;
//     let filename = req.file.filename;

//     const newlisting = new Listing(req.body.listing);
//     newlisting.owner = req.user._id;
//     newlisting.image = { url, filename };
//     await newlisting.save();
//     req.flash("success", "New Listing Created!..");
//     res.redirect("/listings");
// };

module.exports.createListing = async (req, res, next) => {
    let url = req.file.path;
    let filename = req.file.filename;
    
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    
    // Geocode location
    newListing.geometry = await getCoordinates(newListing.location, newListing.country);
    
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing Not Found For Editing!..");
        res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl.replace("/upload", "/upload/w_250")

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    
    // Check if location or country has changed to update geometry
    if (req.body.listing.location !== listing.location || req.body.listing.country !== listing.country) {
        listing.geometry = await getCoordinates(
            req.body.listing.location || listing.location,
            req.body.listing.country || listing.country
        );
    }

    // Update other fields
    Object.assign(listing, req.body.listing);

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }
    
    await listing.save();
    req.flash("success", "Listing Updated!..");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!..");
    res.redirect("/listings");
};