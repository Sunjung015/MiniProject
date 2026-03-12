const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// แสดงสินค้าทั้งหมด
router.get("/products", async (req, res) => {
  const products = await Product.find();
  res.render("products/index", { products });
});

// หน้าเพิ่มสินค้า
router.get("/products/add", (req, res) => {
  res.render("products/add");
});

// บันทึกสินค้า
router.post("/products/add", async (req, res) => {
  const { name, costPrice, sellingPrice, stock, category, imageUrl, promotionType, promoThreshold, promoDiscountValue } = req.body;

  await Product.create({
    name,
    costPrice,
    sellingPrice,
    stock,
    category,
    imageUrl,
    promotionType,
    promoThreshold: Number(promoThreshold) || 0,
    promoDiscountValue: Number(promoDiscountValue) || 0,
  });

  res.redirect("/products");
});

// ลบสินค้า
router.get("/products/delete/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect("/products");
});

// หน้าแก้ไขสินค้า
router.get("/products/edit/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render("products/edit", { item: product });
});

// บันทึกการแก้ไขสินค้า
router.post("/products/edit/:id", async (req, res) => {
  const { name, costPrice, sellingPrice, stock, category, imageUrl, promotionType, promoThreshold, promoDiscountValue } = req.body;
  await Product.findByIdAndUpdate(req.params.id, {
    name,
    costPrice,
    sellingPrice,
    stock,
    category,
    imageUrl,
    promotionType,
    promoThreshold: Number(promoThreshold) || 0,
    promoDiscountValue: Number(promoDiscountValue) || 0,
  });
  res.redirect("/products");
});

module.exports = router;
