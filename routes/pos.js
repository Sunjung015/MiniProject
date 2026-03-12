const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// หน้า POS
router.get("/pos", async (req, res) => {
  const products = await Product.find();
  res.render("pos/index", { products });
});

// กดขายสินค้า
router.post("/pos/sell", async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);

  if (!product) {
    return res.send("ไม่พบสินค้า");
  }

  if (product.stock < quantity) {
    return res.send("สินค้าไม่พอ");
  }

  // ตัด stock
  product.stock -= quantity;
  await product.save();

  res.redirect("/pos");
});

module.exports = router;
