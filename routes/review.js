const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
// const { reviewSchema } = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");


// ===============================================
// // Chatgpt code
// const validateReview = (req, res, next) => {
//     // console.log("INSIDE validateReview, req.body =", req.body);


//     // ✅ Step 1: guard against blank body
//     if (!req.body || !req.body.review) {
//         throw new ExpressError(400, "Review data is required");
//     }

//     // ✅ Step 2: Joi validation
//     const { error } = reviewSchema.validate(req.body);
//     if (error) {
//         let errMsg = error.details.map(el => el.message).join(",");
//         throw new ExpressError(400, errMsg);
//     }

//     next();
// };


// const validateReview = (req, res, next) => {
//     let { error } = reviewSchema.validate(req.body);
//     if(error) {
//         let errMsg = error.details.map((el) => el.message).join(",");
//         // throw new ExpressError(400, error);
//         throw new ExpressError(400, errMsg);
//     } else {
//         next();
//     }
// }

// ===============================================

/* Reviews */
// Post Review Route
router.post(
    "/", 
    isLoggedIn,
    validateReview, 
    wrapAsync(async (req, res) => {
        // console.log("REQ BODY =", req.body);   // 👈 add this
        // console.log(req.params.id);

        let listing = await Listing.findById(req.params.id);
        let newReview = new Review(req.body.review);
        newReview.author = req.user._id;
        console.log(newReview);

        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();

        req.flash("success", "New Review Created!");

        // console.log("new review saved");
        // res.send("new review saved");
        res.redirect(`/listings/${listing._id}`);
    })
);

// ===============================================

// Delete Review Route
router.delete(
    "/:reviewId", 
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(async (req, res) => {
        let { id, reviewId } = req.params;

        await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review Deleted!");

        res.redirect(`/listings/${id}`);
    })
);

// // ===============================================

// /* Reviews */
// // Post Review Route
// router.post(
//     "/listings/:id/reviews", 
//     validateReview, 
//     wrapAsync(async (req, res) => {
//         // console.log("REQ BODY =", req.body);   // 👈 add this
//         let listing = await Listing.findById(req.params.id);
//         let newReview = new Review(req.body.review);

//         listing.reviews.push(newReview);

//         await newReview.save();
//         await listing.save();

//         // console.log("new review saved");
//         // res.send("new review saved");
//         res.redirect(`/listings/${listing._id}`);
//     })
// );

// // ===============================================

// // Delete Review Route
// router.delete("/listings/:id/reviews/:reviewId", wrapAsync(async (req, res) => {
//     let { id, reviewId } = req.params;

//     await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
//     await Review.findByIdAndDelete(reviewId);

//     res.redirect(`/listings/${id}`);
// }));

// ===============================================

module.exports = router;