
const express = require("express");
const NodeCache = require("node-cache");

const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const cache = new NodeCache({ stdTTL: 60 });

// GET all doctors - public
router.get("/", async (req, res, next) => {
  try {
    const cachedDoctors = cache.get("doctors:all");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find();

    cache.set("doctors:all", doctors);

    res.set("X-Cache", "MISS");

    res.status(200).json({
      success: true,
      doctors
    });

  } catch (error) {
    next(error);
  }
});

// PATCH doctor availability - doctor only
router.patch("/:id",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const { isAvailable } = req.body;

      if (typeof isAvailable !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isAvailable must be true or false"
        });
      }

      const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        { isAvailable },
        { new: true, runValidators: true }
      );

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found"
        });
      }

      cache.del("doctors:all");

      res.status(200).json({
        success: true,
        message: "Doctor availability updated",
        doctor
      });

    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
