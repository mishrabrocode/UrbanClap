const router = require("express").Router();
const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Complaint = require("../models/Complaint");
const { protect, allow } = require("../middleware/auth");
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && d >= new Date().toISOString().slice(0, 10);

router.use(protect);
router.post("/", allow("customer"), async (req, res, next) => {
  try {
    const { serviceId, date, slot, paymentMethod = "Cash" } = req.body;
    if (!validDate(date) || !slot) return res.status(400).json({ message: "Choose a valid future date and time slot." });
    const service = await Service.findOne({ _id: serviceId, active: true }).populate("provider");
    if (!service || service.provider.status !== "approved") return res.status(404).json({ message: "Service is unavailable." });
    if (!service.provider.slots.includes(slot)) return res.status(400).json({ message: "Provider does not offer this time slot." });
    const taken = await Booking.exists({ provider: service.provider._id, date, slot, status: { $nin: ["Rejected", "Cancelled"] } });
    if (taken) return res.status(409).json({ message: "That time slot has already been booked." });
    const booking = await Booking.create({ customer: req.user._id, provider: service.provider._id, service: service._id, date, slot, paymentMethod });
    res.status(201).json(await booking.populate(["customer", "provider", "service"]));
  } catch(e) { next(e); }
});
router.get("/mine", async (req, res, next) => {
  try {
    const filter = req.user.role === "customer" ? { customer: req.user._id } : req.user.role === "provider" ? { provider: req.user._id } : {};
    res.json(await Booking.find(filter).populate("customer", "name phone").populate("provider", "name phone").populate({ path: "service", populate: { path: "category", select: "name" } }).sort("-createdAt"));
  } catch(e) { next(e); }
});
router.patch("/:id/status", allow("provider", "admin"), async (req, res, next) => {
  try {
    const allowed = { Pending: ["Accepted", "Rejected"], Accepted: ["In progress"], "In progress": ["Completed"] };
    const booking = await Booking.findOne(req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, provider: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    if (!allowed[booking.status]?.includes(req.body.status)) return res.status(400).json({ message: "Invalid booking status transition." });
    booking.status = req.body.status; await booking.save(); res.json(booking);
  } catch(e) { next(e); }
});
router.patch("/:id/reschedule", allow("customer"), async (req, res, next) => {
  try {
    const { date, slot } = req.body;
    if (!validDate(date) || !slot) return res.status(400).json({ message: "Choose a valid date and slot." });
    const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id, status: { $in: ["Pending", "Accepted"] } });
    if (!b) return res.status(404).json({ message: "Booking cannot be rescheduled." });
    if (await Booking.exists({ provider: b.provider, date, slot, _id: { $ne: b._id }, status: { $nin: ["Rejected", "Cancelled"] } })) return res.status(409).json({ message: "That slot is already taken." });
    b.date = date; b.slot = slot; b.status = "Pending"; await b.save(); res.json(b);
  } catch(e) { next(e); }
});
router.patch("/:id/cancel", allow("customer"), async (req, res, next) => {
  try { const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id, status: { $in: ["Pending", "Accepted"] } }); if (!b) return res.status(404).json({ message: "Booking cannot be cancelled." }); b.status = "Cancelled"; await b.save(); res.json(b); } catch(e) { next(e); }
});
router.post("/:id/payment", allow("customer"), async (req, res, next) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id, status: "Accepted", paymentMethod: "Online" });
    if (!b) return res.status(400).json({ message: "Only accepted online-payment bookings can be paid." });
    // Demo ledger only. Replace this endpoint with a verified payment-gateway webhook before production.
    b.paymentStatus = "Paid"; b.paymentReference = `DEMO-${Date.now()}`; await b.save();
    res.json({ message: "Demo payment recorded. No real money was charged.", booking: b });
  } catch(e) { next(e); }
});
router.post("/:id/review", allow("customer"), async (req, res, next) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id, status: "Completed" });
    if (!b) return res.status(400).json({ message: "Only completed bookings can be reviewed." });
    const rating = Number(req.body.rating);
    if (rating < 1 || rating > 5) return res.status(400).json({ message: "Rating must be from 1 to 5." });
    b.rating = rating; b.review = req.body.review || ""; await b.save(); res.json(b);
  } catch(e) { next(e); }
});
router.post("/:id/complaints", allow("customer"), async (req, res, next) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
    if (!b) return res.status(404).json({ message: "Booking not found." });
    res.status(201).json(await Complaint.create({ booking: b._id, customer: req.user._id, message: req.body.message }));
  } catch(e) { next(e); }
});
module.exports = router;
