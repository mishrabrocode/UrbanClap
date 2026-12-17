const router = require("express").Router();
const Category = require("../models/Category");
const { protect, allow } = require("../middleware/auth");
router.get("/", async (req, res, next) => { try { res.json(await Category.find().sort("name")); } catch(e) { next(e); } });
router.post("/", protect, allow("admin"), async (req, res, next) => { try { res.status(201).json(await Category.create({ name: req.body.name, description: req.body.description, icon: req.body.icon })); } catch(e) { next(e); } });
router.delete("/:id", protect, allow("admin"), async (req, res, next) => { try { const Service = require("../models/Service"); if (await Service.exists({ category: req.params.id })) return res.status(409).json({ message: "Remove or reassign services in this category first." }); await Category.findByIdAndDelete(req.params.id); res.json({ message: "Category deleted." }); } catch(e) { next(e); } });
module.exports = router;
