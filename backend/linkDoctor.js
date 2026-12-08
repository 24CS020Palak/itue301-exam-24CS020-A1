
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Doctor = require("./models/Doctor");

async function linkDoctor() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({
      email: "doctor@medislot.com"
    });

    const doctor = await Doctor.findOne({
      name: "Dr. Rahul Sharma"
    });

    if (!user || !doctor) {
      throw new Error("Doctor login or doctor profile not found");
    }

    user.doctorId = doctor._id;
    await user.save();

    console.log("Doctor account linked successfully!");
    console.log("Login:", user.email);
    console.log("Doctor:", doctor.name);
    console.log("Doctor ID:", doctor._id);

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

linkDoctor();
