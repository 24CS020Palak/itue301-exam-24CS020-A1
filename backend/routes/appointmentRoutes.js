
const express = require("express");
const mongoose = require("mongoose");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const appointmentEvents = require("../events/appointmentEvents");

const router = express.Router();

// ==========================================
// POST: Book appointment (Patient only)
// ==========================================
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType } = req.body;

      const doctor = await Doctor.findById(doctorId);

      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Doctor does not exist or is unavailable"
        });
      }

      // Normalize date to midnight UTC
      const appointmentDate = new Date(
        new Date(date).toISOString().slice(0, 10) +
        "T00:00:00.000Z"
      );

      // Check duplicate booking
      const existing = await Appointment.findOne({
        doctorId,
        date: appointmentDate,
        timeSlot,
        status: { $ne: "cancelled" }
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "This doctor and time slot are already booked"
        });
      }

      // Calculate fee on server
      const fee = visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

      // Generate unique appointment number
      const appointmentNo =
        "MS" + Date.now() +
        Math.floor(100 + Math.random() * 900);

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: appointmentDate,
        timeSlot,
        visitType,
        fee
      });

      // Send successful response immediately
      res.status(201).json({
        success: true,
        message: "Appointment booked successfully",
        appointment: {
          ...appointment.toObject(),
          doctorName: doctor.name
        }
      });

      // Trigger background reminder asynchronously
      setImmediate(() => {
        appointmentEvents.emit("appointment-booked", {
          appointmentNo,
          doctorName: doctor.name,
          date: appointmentDate,
          timeSlot
        });
      });

    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "This appointment slot is already booked"
        });
      }

      next(error);
    }
  }
);

// ==========================================
// GET: Patient's appointments
// ==========================================
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  async (req, res, next) => {
    try {
      const appointments = await Appointment.find({
        patientId: req.user.id
      })
        .populate("doctorId", "name specialization")
        .sort({ date: -1 });

      res.status(200).json({
        success: true,
        appointments
      });

    } catch (error) {
      next(error);
    }
  }
);

// ==========================================
// GET: Logged-in doctor's appointments
// ==========================================
router.get(
  "/doctor",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id)
        .select("doctorId");

      if (!user || !user.doctorId) {
        return res.status(403).json({
          success: false,
          message: "Doctor profile is not linked to this account"
        });
      }

      const appointments = await Appointment.find({
        doctorId: user.doctorId
      })
        .populate("patientId", "name email phone")
        .populate("doctorId", "name specialization")
        .sort({ date: 1, timeSlot: 1 });

      res.status(200).json({
        success: true,
        appointments
      });

    } catch (error) {
      next(error);
    }
  }
);

// ==========================================
// PATCH: Cancel appointment (Owner only)
// ==========================================
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment ID"
        });
      }

      const appointment = await Appointment.findById(
        req.params.id
      );

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      if (appointment.patientId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot cancel another patient's appointment"
        });
      }

      if (appointment.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only booked appointments can be cancelled"
        });
      }

      appointment.status = "cancelled";
      await appointment.save();

      res.status(200).json({
        success: true,
        message: "Appointment cancelled successfully",
        appointment
      });

    } catch (error) {
      next(error);
    }
  }
);

// ==========================================
// PATCH: Update appointment status (Doctor)
// ==========================================
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment ID"
        });
      }

      // Get linked doctor profile
      const user = await User.findById(req.user.id)
        .select("doctorId");

      if (!user || !user.doctorId) {
        return res.status(403).json({
          success: false,
          message: "Doctor profile is not linked"
        });
      }

      const appointment = await Appointment.findById(
        req.params.id
      );

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      // Verify appointment belongs to this doctor
      if (
        appointment.doctorId.toString() !==
        user.doctorId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot update another doctor's appointment"
        });
      }

      // Allowed status sequence
      const statusOrder = [
        "booked",
        "checked-in",
        "in-consultation",
        "completed"
      ];

      const currentIndex = statusOrder.indexOf(
        appointment.status
      );

      const newIndex = statusOrder.indexOf(
        req.body.status
      );

      // Only next status is allowed
      if (
        currentIndex === -1 ||
        newIndex !== currentIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status transition. Move only to the next status."
        });
      }

      appointment.status = req.body.status;
      await appointment.save();

      res.status(200).json({
        success: true,
        message: "Appointment status updated successfully",
        appointment
      });

    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
