const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema({
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      qty: Number,
      price: Number,
    },
  ],
  totalAmount: Number,
  discount: Number,
  netAmount: Number,
  paymentMethod: { type: String, enum: ["cash", "transfer"], default: "cash" }, // ประเภทการจ่ายเงิน
  member: { type: mongoose.Schema.Types.ObjectId, ref: "Member" }, // สมาชิกที่ซื้อ (ถ้ามี)
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Sale", saleSchema);
