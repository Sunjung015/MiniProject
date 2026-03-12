const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  costPrice: Number, // ราคาทุน
  sellingPrice: Number, // ราคาขาย
  stock: Number,
  category: String,
  imageUrl: String, // รูปภาพสินค้า
  promotionType: { type: String, enum: ["none", "buy2get1", "bulk"], default: "none" },
  promoThreshold: { type: Number, default: 0 }, // เช่น ซื้อครบ 2 (สำหรับ 2แถม1) หรือครบ 5 (สำหรับราคาสุดคุ้ม)
  promoDiscountValue: { type: Number, default: 0 }, // จำนวนเงินที่ลดต่อหน่วย หรือลดรายชิ้น
});

module.exports = mongoose.model("Product", productSchema);
