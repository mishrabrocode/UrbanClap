const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: "" },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ["customer", "provider", "admin"], default: "customer" },
  status: { type: String, enum: ["active", "pending", "approved", "rejected", "suspended"], default: "active" },
  bio: { type: String, maxlength: 1000, default: "" },
  slots: { type: [String], default: ["09:00", "11:00", "14:00", "16:00"] }
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);
