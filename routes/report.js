const express = require("express");
const router = express.Router();
const Sale = require("../models/Sale");

// middleware ตรวจสอบ login และสิทธิ์ 
function isOwner(req, res, next) {
  if (!req.session.user || req.session.user.role !== "owner") {
    // ถ้าไม่ได้ล็อกอินหรือไม่ได้เป็น owner ให้กลับไป dashboard หรือหน้าแรก
    return res.redirect("/");
  }
  next();
}

// หน้า Report
router.get("/report", isOwner, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // สร้างเงื่อนไขการค้นหา
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        // เริ่มต้นจาก 00:00:00 ของวันที่เลือก
        query.createdAt.$gte = new Date(startDate + "T00:00:00.000Z");
      }
      if (endDate) {
        // สิ้นสุดที่ 23:59:59 ของวันที่เลือก
        query.createdAt.$lte = new Date(endDate + "T23:59:59.999Z");
      }
    }

    // ดึงข้อมูลการขายตามเงื่อนไข เรียงจากใหม่ไปเก่า
    const sales = await Sale.find(query)
      .populate("items.product")
      .populate("member")
      .sort({ createdAt: -1 });
    
    // คำนวณยอดขายรวมทั้งหมด
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.netAmount, 0);

    res.render("report/index", { 
      sales, 
      totalRevenue,
      startDate: startDate || "",
      endDate: endDate || ""
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("เกิดข้อผิดพลาดในการดึงข้อมูลรายงาน");
  }
});

module.exports = router;
