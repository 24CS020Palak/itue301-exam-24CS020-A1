
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true,
    select: false
  },

  phone: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/
  },

  role: {
    type: String,
    enum: ["patient", "doctor", "admin"],
    default: "patient"
  },

  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    default: null
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema, "User");
