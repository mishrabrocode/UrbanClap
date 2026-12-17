const mongoose = require("mongoose");
module.exports = mongoose.model("Service", new mongoose.Schema({
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 1000 },
  active: { type: Boolean, default: true }
}, { timestamps: true }));
