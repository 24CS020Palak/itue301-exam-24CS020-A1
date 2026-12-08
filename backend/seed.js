
require("dotenv").config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});

    await Doctor.insertMany([
      {
        name: "Dr. Rahul Sharma",
        specialization: "Cardiologist",
        consultationFee: 500,
        isAvailable: true
      },
      {
        name: "Dr. Priya Patel",
        specialization: "Dermatologist",
        consultationFee: 700,
        isAvailable: true
      },
      {
        name: "Dr. Amit Shah",
        specialization: "Neurologist",
        consultationFee: 1000,
        isAvailable: false
      }
    ]);

    console.log("3 Doctors seeded successfully");

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
