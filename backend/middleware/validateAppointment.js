
const mongoose = require("mongoose");

const allowedSlots = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30"
];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID"
    });
  }

  if (!date || isNaN(Date.parse(date))) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date"
    });
  }

  const parsedDate = new Date(date);

  if (
    parsedDate.toISOString().slice(0, 10) !==
    String(date).slice(0, 10)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date"
    });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const appointmentDate = new Date(
    parsedDate.toISOString().slice(0, 10) + "T00:00:00.000Z"
  );

  if (appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past"
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid time slot"
    });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type"
    });
  }

  next();
};

module.exports = validateAppointment;
