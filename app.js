const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");

const app = express();

// เชื่อม MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/posDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// session
app.use(
  session({
    secret: "pos-secret",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});

// routes
const productRoute = require("./routes/product");
const authRoute = require("./routes/auth");
const posRoute = require("./routes/pos");
const saleRoute = require("./routes/sale");
const reportRoute = require("./routes/report");
const memberRoute = require("./routes/member");
const employeeRoute = require("./routes/employee");

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.use("/", productRoute);
app.use("/", authRoute);
app.use("/", posRoute);
app.use("/", saleRoute);
app.use("/", reportRoute);
app.use("/", memberRoute);
app.use("/", employeeRoute);

app.get("/", (req, res) => {
  res.redirect("/login"); 
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
