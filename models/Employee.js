const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const employeeSchema = new mongoose.Schema({
  username: String,
  password: String,
  name: String,
  role: { type: String, enum: ["owner", "employee"] },
});

// เข้ารหัส password ก่อน save
employeeSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model("Employee", employeeSchema);
