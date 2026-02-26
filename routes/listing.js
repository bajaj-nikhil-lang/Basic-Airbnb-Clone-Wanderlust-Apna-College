const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
// const ExpressError = require("../utils/ExpressError.js");
// const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");


// ===============================================

// const validateListing = (req, res, next) => {
//     let { error } = listingSchema.validate(req.body);
//     if(error) {
//         let errMsg = error.details.map((el) => el.message).join(",");
//         // throw new ExpressError(400, error);
//         throw new ExpressError(400, errMsg);
//     } else {
//         next();
//     }
// }

// ===============================================

// Index Route - show all listings
router.get(
    "/", 
    wrapAsync(async (req, res) => {
        let allListings = await Listing.find({});
        res.render("listings/index.ejs", { allListings });
    })
);

// ===============================================

// New Route - show form to create new listing
router.get(
    "/new", 
    isLoggedIn, 
    (req, res) => {
    // console.log(req.user);

    // Below code is shifted to middleware.js file
    // if(!req.isAuthenticated()) {
    //     req.flash("error", "you must be logged in to create listing!");
    //     return res.redirect("/login");
    // }
        res.render("listings/new.ejs");
    }
);

// ===============================================

// Show Route - show details of a listing
router.get(
    "/:id", 
    wrapAsync(async (req, res) => {
        let { id } = req.params;
        const listing = await Listing.findById(id)
            .populate({
                path: "reviews", 
                populate: {
                    path: "author",
                },
            })
            .populate("owner");
        if(!listing) {
            req.flash("error", "Listing you requested for does not exist!");
            res.redirect("/listings");
        } else {
            console.log(listing);
            res.render("listings/show.ejs", { listing });
        }
    })
);

// ===============================================

// Create Route - create a new listing
router.post(
    "/", 
    isLoggedIn,
    validateListing,
    wrapAsync(async (req, res, next) => {     
        const newListing = new Listing(req.body.listing);
        // console.log(req.uer);
        newListing.owner = req.user._id;
        await newListing.save();
        req.flash("success", "New Listing Created!");
        res.redirect("/listings");
    })
);

// ***********************************************

// app.post(
//     "/listings", 
//     wrapAsync(async (req, res, next) => {     
//         let result = listingSchema.validate(req.body);
//         console.log(result);
//         if(result.error) {
//             throw new ExpressError(400, result.error);
//         }
//         const newListing = new Listing(req.body.listing);
//         await newListing.save();
//         res.redirect("/listings");
//     })
// );

// *************************************************

// app.post(
//     "/listings", 
//     wrapAsync(async (req, res, next) => {     
//         if(!req.body.listing) {
//             throw new ExpressError(400, "Send valid data for listing");
//         }   
//         const newListing = new Listing(req.body.listing);
        
//         if (!newListing.title) {
//             throw new ExpressError(400, "Title is missing!");
//         }
//         if (!newListing.description) {
//             throw new ExpressError(400, "Description is missing!");
//         }
//         if (!newListing.location) {
//             throw new ExpressError(400, "Location is missing!");
//         }
//         await newListing.save();
//         res.redirect("/listings");
//     })
// );

// *************************************************

// // chatgpt suggested code for this route, but I have edited it to use wrapAsync and ExpressError for better error handling. I have also added a check to ensure that the request body contains valid data for the listing before attempting to create a new listing in the database. If the data is invalid, an ExpressError with a status code of 400 and a message indicating that valid data must be sent for the listing will be thrown. This helps to prevent the creation of listings with incomplete or incorrect data and provides a clear error message to the client when such an issue occurs.
// app.post(
//   "/listings",
//   wrapAsync(async (req, res, next) => {

//     // if (!req.body || !req.body.listing) {
//     if (!req.body.listing) {
//       throw new ExpressError(400, "Send valid data for listing");
//     }

//     const newListing = new Listing(req.body.listing);
//     await newListing.save();
//     res.redirect("/listings");
//   })
// );



// ***********************************************

// app.post("/listings", async (req, res, next) => {
//     try {
//         // let {title, description, image, price, location, country} = req.body;
        
//         const newListing = new Listing(req.body.listing);
//         await newListing.save();
//         res.redirect("/listings");
//     }
//     catch (err) {
//         next(err);
//     }
// });

// ===============================================

// Edit Route
router.get(
    "/:id/edit", 
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        let { id } = req.params;
        const listing = await Listing.findById(id);

        if(!listing) {
            req.flash("error", "Listing you requested for does not exist!");
            res.redirect("/listings");
        } else {
            res.render("listings/edit.ejs", { listing });
        }
    })
);

// ===============================================

// Update Route

router.put(
    "/:id", 
    isLoggedIn,
    isOwner,
    validateListing,
    wrapAsync(async (req, res) => {
        let { id } = req.params;
        await Listing.findByIdAndUpdate(id, {...req.body.listing});
        // res.redirect("/listings");
        req.flash("success", "Listing Updated!");
        res.redirect(`/listings/${id}`);
    })
);

// ************************************************

// app.put("/listings/:id", wrapAsync(async (req, res) => {
//     if(!req.body.listing) {
//         throw new ExpressError(400, "Send valid data for listing");
//     }

//     let { id } = req.params;
//     await Listing.findByIdAndUpdate(id, {...req.body.listing});
//     // res.redirect("/listings");
//     res.redirect(`/listings/${id}`);
    
// }));

// ===============================================

// Delete Route
router.delete(
    "/:id",
    isLoggedIn, 
    isOwner,
    wrapAsync(async (req, res) => {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
        req.flash("success", "Listing Deleted!");
        res.redirect("/listings");
    })
);

// ===============================================

module.exports = router;