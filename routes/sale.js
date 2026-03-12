const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Sale = require("../models/Sale");
const Member = require("../models/Member");

// หน้า Sale
router.get("/sales", async (req, res) => {
  try {
    const products = await Product.find({ stock: { $gt: 0 } });
    
    // ใช้ session แทนตัวแปร global เพื่อป้องกันข้อมูลตะกร้าปนกันระหว่างผู้ใช้
    if (!req.session.cart) {
      req.session.cart = [];
    }
    
    res.render("sale/index", { products, cart: req.session.cart });
  } catch (error) {
    console.error(error);
    res.status(500).send("เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า");
  }
});

router.get("/sale", (req, res) => {
  res.redirect("/sales");
});

// เพิ่มเข้าตะกร้า
router.post("/sales/add", async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).send("ไม่พบสินค้านี้");
    }

    if (!req.session.cart) {
      req.session.cart = [];
    }

    // ตรวจสอบว่าสินค้ามีอยู่ในตะกร้าแล้วหรือไม่
    const existingItemIndex = req.session.cart.findIndex(item => item.productId === productId);

    if (existingItemIndex > -1) {
      // มีอยู่แล้ว ให้บวกจำนวนและราคาเพิ่ม
      req.session.cart[existingItemIndex].quantity += qty;
      req.session.cart[existingItemIndex].subtotal = product.sellingPrice * req.session.cart[existingItemIndex].quantity;
      // อัปเดตข้อมูลโปรโมชั่นล่าสุดด้วย (เผื่อมีการแก้ไขสินค้า)
      req.session.cart[existingItemIndex].promotionType = product.promotionType;
      req.session.cart[existingItemIndex].promoThreshold = product.promoThreshold;
      req.session.cart[existingItemIndex].promoDiscountValue = product.promoDiscountValue;
    } else {
    // คำนวณส่วนลดโปรโมชั่นเบื้องต้น (ถ้ามี)
    let itemPrice = product.sellingPrice;
    let promoDescription = "";
    
    // บันทึกข้อมูลโปรโมชั่นลงในตะกร้า
    req.session.cart.push({
      productId,
      name: product.name,
      imageUrl: product.imageUrl,
      quantity: qty,
      price: product.sellingPrice,
      promotionType: product.promotionType,
      promoThreshold: product.promoThreshold,
      promoDiscountValue: product.promoDiscountValue,
      subtotal: product.sellingPrice * qty
    });
    }

    res.redirect("/sales");
  } catch (error) {
    console.error(error);
    res.status(500).send("เกิดข้อผิดพลาดในการโหลดสินค้าลงตะกร้า");
  }
});

// ชำระเงิน
router.post("/sales/pay", async (req, res) => {
  try {
    const { paymentMethod, memberPhone } = req.body;

    if (!req.session.cart || req.session.cart.length === 0) {
      return res.redirect("/sales");
    }

    let totalAmount = 0;
    const saleItems = [];

    // วนลูปหักสต็อกและเตรียมข้อมูล
    for (let item of req.session.cart) {
      const product = await Product.findById(item.productId);
      
      if (product) {
        if (product.stock >= item.quantity) {
          product.stock -= item.quantity;
          await product.save();
          
          let itemSubtotal = item.price * item.quantity;
          let itemDiscount = 0;

          //คำนวณโปรโมชั่นเดิม (สินค้า)
          if(product.promotionType === 'buy2get1' && product.promoThreshold > 0) {
            // ซื้อ N แถม 1 (เช่น ซื้อ 2 แถม 1 คือ ทุกๆ 3 ชิ้น ลดไป 1 ชิ้น)
            const setSize = product.promoThreshold + 1;
            const freeItems = Math.floor(item.quantity / setSize);
            itemDiscount = freeItems * item.price;
          } else if (product.promotionType === 'bulk' && item.quantity >= product.promoThreshold) {
            // ซื้อครบจำนวน ลดชิ้นละ X บาท
            itemDiscount = item.quantity * product.promoDiscountValue;
          }

          const finalItemPrice = itemSubtotal - itemDiscount;
          totalAmount += finalItemPrice;
          
          saleItems.push({
            product: product._id,
            qty: item.quantity,
            price: item.price
          });
        }
      }
    }

    // จัดการสมาชิกและส่วนลดสมาชิก (ถ้ามี)
    let memberId = null;
    let memberDiscount = 0;
    if (memberPhone) {
      const member = await Member.findOne({ phone: memberPhone });
      if (member) {
        memberId = member._id;
        // ตัวอย่าง: ลดเพิ่ม 5% สำหรับสมาชิก
        memberDiscount = Math.floor(totalAmount * 0.05);
        
        // เพิ่มแต้ม (ทุก 20 บาท ได้ 1 แต้ม)
        const earnedPoints = Math.floor((totalAmount - memberDiscount) / 20);
        member.point += earnedPoints;
        await member.save();
      }
    }

    // บันทึกการขาย
    if (saleItems.length > 0) {
      const netAmount = totalAmount - memberDiscount;

      const newSale = new Sale({
        items: saleItems,
        totalAmount: totalAmount,
        discount: memberDiscount,
        netAmount: netAmount > 0 ? netAmount : 0,
        paymentMethod: paymentMethod || "cash",
        member: memberId
      });
      await newSale.save();
    }

    // ล้างตะกร้าหลังการชำระเงินสำเร็จ
    req.session.cart = [];
    res.redirect("/sales");
  } catch (error) {
    console.error(error);
    res.status(500).send("เกิดข้อผิดพลาดในการชำระเงิน");
  }
});

module.exports = router;
