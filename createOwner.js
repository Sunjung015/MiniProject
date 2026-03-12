const mongoose = require("mongoose");
const Employee = require("./models/Employee");

mongoose.connect("mongodb://127.0.0.1:27017/posDB");

async function createOwner() {
  const owner = new Employee({
    username: "admin",
    password: "1234",
    name: "Owner",
    role: "owner",
  });

  await owner.save();
  console.log("Owner created");
  process.exit();
}

createOwner();
