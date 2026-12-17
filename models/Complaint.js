const mongoose = require("mongoose");
module.exports = mongoose.model("Complaint", new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ["Open", "Resolved"], default: "Open" }
}, { timestamps: true }));
