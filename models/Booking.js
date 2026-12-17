const mongoose = require("mongoose");
const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  date: { type: String, required: true },
  slot: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Accepted", "Rejected", "In progress", "Completed", "Cancelled"], default: "Pending" },
  paymentMethod: { type: String, enum: ["Cash", "Online"], default: "Cash" },
  paymentStatus: { type: String, enum: ["Unpaid", "Paid", "Failed"], default: "Unpaid" },
  paymentReference: String,
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String, maxlength: 1000 },
  reviewHidden: { type: Boolean, default: false }
}, { timestamps: true });
bookingSchema.index({ provider: 1, date: 1, slot: 1 });
module.exports = mongoose.model("Booking", bookingSchema);
