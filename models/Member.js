const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({
  name: String,
  phone: String,
  point: { type: Number, default: 0 },
});

module.exports = mongoose.model("Member", memberSchema);
