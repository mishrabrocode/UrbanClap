const router = require("express").Router();
const Service = require("../models/Service");
const User = require("../models/User");
const { protect, allow } = require("../middleware/auth");

router.get("/", async (req, res, next) => {
  try {
    const filter = { active: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.$or = [{ name: new RegExp(req.query.search, "i") }, { description: new RegExp(req.query.search, "i") }];
    if (req.query.minPrice || req.query.maxPrice) filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    const sort = req.query.sort === "price_asc" ? { price: 1 } : req.query.sort === "price_desc" ? { price: -1 } : { createdAt: -1 };
    const services = await Service.find(filter).populate("category", "name icon").populate({ path: "provider", match: { status: "approved" }, select: "name bio phone status" }).sort(sort);
    res.json(services.filter(s => s.provider));
  } catch(e) { next(e); }
});
router.get("/mine", protect, allow("provider"), async (req, res, next) => { try { res.json(await Service.find({ provider: req.user._id }).populate("category", "name")); } catch(e) { next(e); } });
router.post("/", protect, allow("provider"), async (req, res, next) => {
  try {
    if (req.user.status !== "approved") return res.status(403).json({ message: "Your provider account must be approved before listing services." });
    const { name, description, price, category } = req.body;
    res.status(201).json(await Service.create({ provider: req.user._id, category, name, description, price }));
  } catch(e) { next(e); }
});
router.patch("/:id", protect, allow("provider"), async (req, res, next) => {
  try {
    const s = await Service.findOne({ _id: req.params.id, provider: req.user._id });
    if (!s) return res.status(404).json({ message: "Service not found." });
    ["name", "description", "price", "category", "active"].forEach(k => { if (req.body[k] !== undefined) s[k] = req.body[k]; });
    await s.save(); res.json(s);
  } catch(e) { next(e); }
});
router.delete("/:id", protect, allow("provider"), async (req, res, next) => {
  try { const s = await Service.findOneAndDelete({ _id: req.params.id, provider: req.user._id }); if (!s) return res.status(404).json({ message: "Service not found." }); res.json({ message: "Service removed." }); } catch(e) { next(e); }
});
module.exports = router;
