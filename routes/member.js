const express = require("express");
const router = express.Router();
const Member = require("../models/Member");

// หน้าแสดงรายการสมาชิก
router.get("/members", async (req, res) => {
  const members = await Member.find().sort({ name: 1 });
  res.render("members/index", { members });
});

// หน้าเพิ่มสมาชิก
router.get("/members/add", (req, res) => {
  res.render("members/add");
});

// บันทึกสมาชิกใหม่
router.post("/members/add", async (req, res) => {
  const { name, phone, point } = req.body;
  await Member.create({ name, phone, point: point || 0 });
  res.redirect("/members");
});

// หน้าแก้ไขสมาชิก
router.get("/members/edit/:id", async (req, res) => {
  const member = await Member.findById(req.params.id);
  res.render("members/edit", { member });
});

// บันทึกการแก้ไขสมาชิก
router.post("/members/edit/:id", async (req, res) => {
  const { name, phone, point } = req.body;
  await Member.findByIdAndUpdate(req.params.id, { name, phone, point });
  res.redirect("/members");
});

// ลบสมาชิก
router.get("/members/delete/:id", async (req, res) => {
  await Member.findByIdAndDelete(req.params.id);
  res.redirect("/members");
});

module.exports = router;
