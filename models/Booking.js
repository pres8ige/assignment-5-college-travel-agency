const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    packageId: {
      type: Number,
      required: true
    },
    packageTitle: {
      type: String,
      required: true,
      trim: true
    },
    coordinatorName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    collegeName: {
      type: String,
      required: true,
      trim: true
    },
    students: {
      type: Number,
      required: true,
      min: 10
    },
    travelDate: {
      type: String,
      required: true,
      trim: true
    },
    packageSlug: {
      type: String,
      required: true,
      trim: true
    },
    notes: {
      type: String,
      default: "",
      trim: true
    },
    estimatedCost: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      default: "Pending Review",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
