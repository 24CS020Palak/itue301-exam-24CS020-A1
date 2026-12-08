
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("[DB] MongoDB Connected Successfully");
  } catch (error) {
    console.error("[DB ERROR]", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
