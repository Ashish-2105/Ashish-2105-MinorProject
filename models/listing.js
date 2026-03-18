const mongoose = require('mongoose');
const Scehema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Scehema({
    // title:{    
    //     type : String,
    //     required : true
    // },
    // description: String,
    // image : {
    //     url: String,
    //     filename: String
    // },
    // price: Number,
    // location: String,
    // country: String,
    title: String,
    description: String,
    image: {
        url: String,
        filename: String,
    },
    price: Number,
    location: String,
    country: String,
    category: {
        type: String,
        enum: ["Rooms", "Iconic Cities", "Mountain Stay", "Castle", "Arctic", "Camping", "Farm House", "Domes", "Play"],
        required: true,
    },
    reviews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review",
        }
    ],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
});


listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
})

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;