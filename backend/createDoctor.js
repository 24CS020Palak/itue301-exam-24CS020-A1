
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function createDoctor() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "doctor@medislot.com";
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Doctor account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash("Doctor@123", 10);

    await User.create({
      name: "Dr. MediSlot",
      email,
      password: hashedPassword,
      phone: "9876543210",
      role: "doctor"
    });

    console.log("Doctor account created successfully!");
    console.log("Email:", email);
    console.log("Password: Doctor@123");

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

createDoctor();
