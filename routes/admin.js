const router = require("express").Router();
const User = require("../models/User");
const Booking = require("../models/Booking");
const Complaint = require("../models/Complaint");
const { protect, allow } = require("../middleware/auth");
router.use(protect, allow("admin"));
router.get("/overview", async (req, res, next) => {
  try {
    const [customers, providers, pendingProviders, bookings, openComplaints, completed] = await Promise.all([
      User.countDocuments({ role: "customer" }), User.countDocuments({ role: "provider" }),
      User.countDocuments({ role: "provider", status: "pending" }), Booking.countDocuments(),
      Complaint.countDocuments({ status: "Open" }), Booking.countDocuments({ status: "Completed" })
    ]);
    res.json({ customers, providers, pendingProviders, bookings, openComplaints, completed });
  } catch(e) { next(e); }
});
router.get("/providers", async (req, res, next) => { try { res.json(await User.find({ role: "provider" }).select("-password").sort("-createdAt")); } catch(e) { next(e); } });
router.patch("/providers/:id/status", async (req, res, next) => {
  try { if (!["approved", "rejected", "suspended"].includes(req.body.status)) return res.status(400).json({ message: "Invalid provider status." }); const u = await User.findOneAndUpdate({ _id: req.params.id, role: "provider" }, { status: req.body.status }, { new: true }).select("-password"); if (!u) return res.status(404).json({ message: "Provider not found." }); res.json(u); } catch(e) { next(e); }
});
router.get("/customers", async (req, res, next) => { try { res.json(await User.find({ role: "customer" }).select("-password").sort("-createdAt")); } catch(e) { next(e); } });
router.patch("/customers/:id/status", async (req, res, next) => {
  try { if (!["active", "suspended"].includes(req.body.status)) return res.status(400).json({ message: "Invalid customer status." }); const u = await User.findOneAndUpdate({ _id: req.params.id, role: "customer" }, { status: req.body.status }, { new: true }).select("-password"); if (!u) return res.status(404).json({ message: "Customer not found." }); res.json(u); } catch(e) { next(e); }
});
router.get("/bookings", async (req, res, next) => { try { res.json(await Booking.find().populate("customer provider service").sort("-createdAt")); } catch(e) { next(e); } });
router.get("/complaints", async (req, res, next) => { try { res.json(await Complaint.find().populate("customer booking").sort("-createdAt")); } catch(e) { next(e); } });
router.patch("/complaints/:id/resolve", async (req, res, next) => { try { const c = await Complaint.findByIdAndUpdate(req.params.id, { status: "Resolved" }, { new: true }); if (!c) return res.status(404).json({ message: "Complaint not found." }); res.json(c); } catch(e) { next(e); } });
router.patch("/reviews/:id/visibility", async (req, res, next) => { try { const b = await Booking.findById(req.params.id); if (!b || !b.rating) return res.status(404).json({ message: "Review not found." }); b.reviewHidden = !b.reviewHidden; await b.save(); res.json(b); } catch(e) { next(e); } });
module.exports = router;
