const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");
const bcrypt = require("bcrypt");

// middleware ตรวจสอบ login
function isLoggedIn(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

// แสดงหน้า login
router.get("/login", (req, res) => {
  res.render("login");
});

// ตรวจสอบ login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await Employee.findOne({ username });

  if (!user) {
    return res.render("login", { message: "ไม่พบผู้ใช้งาน" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.render("login", { message: "รหัสผ่านไม่ถูกต้อง" });
  }

  req.session.user = {
    id: user._id,
    name: user.name,
    role: user.role,
  };

  req.session.loginSuccess = true; //บอกว่าเพิ่ง Login สำเร็จ

  res.redirect("/dashboard");
});

const Product = require("../models/Product");
const Member = require("../models/Member");
const Sale = require("../models/Sale");

// dashboard
router.get("/dashboard", isLoggedIn, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalMembers = await Member.countDocuments();
    
    // คำนวณยอดขายวันนี้
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const todaySales = await Sale.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.netAmount, 0);

    // ดึง 5 รายการล่าสุด
    const recentSales = await Sale.find()
      .populate("items.product")
      .sort({ createdAt: -1 })
      .limit(5);

    const successMsg = req.session.loginSuccess;
    delete req.session.loginSuccess;

    res.render("dashboard", {
      totalProducts,
      totalMembers,
      todayRevenue,
      recentSales,
      successMsg: successMsg || false
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

// logout
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login");
});

module.exports = router;
