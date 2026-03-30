
const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({
    sku: String,
    color: String,
    price: Number,
    stock: Number
});

const reviewSchema = new mongoose.Schema({
    userId: String,
    rating: Number,
    comment: String
});

const productSchema = new mongoose.Schema({
    name: String,
    category: String,
    variants: [variantSchema],
    reviews: [reviewSchema],
    avgRating: { type: Number, default: 0 }
});

// Calculate avg rating
productSchema.methods.calculateAvgRating = function(){
    if(this.reviews.length === 0){
        this.avgRating = 0;
    } else {
        const sum = this.reviews.reduce((acc, r)=>acc + r.rating, 0);
        this.avgRating = sum / this.reviews.length;
    }
};

// Index for performance
productSchema.index({ category: 1 });

module.exports = mongoose.model("Product", productSchema);
