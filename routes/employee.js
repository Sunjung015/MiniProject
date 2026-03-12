const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");

// Middleware ตรวจสอบสิทธิ์ Owner
function isOwner(req, res, next) {
  if (!req.session.user || req.session.user.role !== "owner") {
    return res.redirect("/dashboard");
  }
  next();
}

// หน้าแสดงรายการพนักงาน (เฉพาะ Owner)
router.get("/employees", isOwner, async (req, res) => {
  const employees = await Employee.find().select("-password"); // ไม่ดึงรหัสผ่านมาแสดง
  res.render("employees/index", { employees });
});

// หน้าเพิ่มพนักงาน
router.get("/employees/add", isOwner, (req, res) => {
  res.render("employees/add");
});

// บันทึกพนักงานใหม่
router.post("/employees/add", isOwner, async (req, res) => {
  const { username, password, name, role } = req.body;
  try {
    await Employee.create({ username, password, name, role });
    res.redirect("/employees");
  } catch (error) {
    console.error(error);
    res.redirect("/employees/add");
  }
});

// หน้าแก้ไขพนักงาน
router.get("/employees/edit/:id", isOwner, async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  res.render("employees/edit", { employee });
});

// บันทึกการแก้ไขพนักงาน
router.post("/employees/edit/:id", isOwner, async (req, res) => {
  const { username, name, role } = req.body;
  await Employee.findByIdAndUpdate(req.params.id, { username, name, role });
  res.redirect("/employees");
});

// ลบพนักงาน
router.get("/employees/delete/:id", isOwner, async (req, res) => {
  // ไม่ให้ลบตัวเอง
  if (req.session.user.id.toString() === req.params.id) {
     return res.redirect("/employees");
  }
  await Employee.findByIdAndDelete(req.params.id);
  res.redirect("/employees");
});

module.exports = router;
