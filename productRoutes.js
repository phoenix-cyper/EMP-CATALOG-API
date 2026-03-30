
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// CREATE
router.post("/", async (req,res)=>{
    try{
        const product = new Product(req.body);
        product.calculateAvgRating();
        const saved = await product.save();
        res.json(saved);
    }catch(err){
        res.status(400).json({error:err.message});
    }
});

// GET ALL
router.get("/", async (req,res)=>{
    const products = await Product.find();
    res.json(products);
});

// AGGREGATION: low stock products
router.get("/low-stock", async (req,res)=>{
    const result = await Product.aggregate([
        { $unwind: "$variants" },
        { $match: { "variants.stock": { $lt: 5 } } }
    ]);
    res.json(result);
});

// AGGREGATION: avg rating by category
router.get("/category-ratings", async (req,res)=>{
    const result = await Product.aggregate([
        { $group: {
            _id: "$category",
            avgCategoryRating: { $avg: "$avgRating" }
        }}
    ]);
    res.json(result);
});

// UPDATE STOCK
router.put("/:id/stock", async (req,res)=>{
    const { sku, stock } = req.body;

    const product = await Product.findById(req.params.id);

    const variant = product.variants.find(v => v.sku === sku);

    if(!variant){
        return res.status(404).json({message:"Variant not found"});
    }

    variant.stock = stock;

    await product.save();

    res.json(product);
});

module.exports = router;
