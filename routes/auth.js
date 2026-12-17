const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const safe = user => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, status: user.status, bio: user.bio, slots: user.slots });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone = "", role = "customer", inviteCode } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    if (!["customer", "provider", "admin"].includes(role)) return res.status(400).json({ message: "Invalid role." });
    if (role === "admin" && inviteCode !== (process.env.ADMIN_INVITE_CODE || "ADMIN-2026")) return res.status(403).json({ message: "Invalid administrator invite code." });
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, phone, password: hash, role, status: role === "provider" ? "pending" : "active" });
    res.status(201).json({ token: makeToken(user._id), user: safe(user) });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase(), role }).select("+password");
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    if (user.status === "suspended") return res.status(403).json({ message: "This account is suspended." });
    res.json({ token: makeToken(user._id), user: safe(user) });
  } catch (e) { next(e); }
});
router.get("/me", protect, (req, res) => res.json({ user: safe(req.user) }));
router.patch("/profile", protect, async (req, res, next) => {
  try {
    const allowed = ["name", "phone", "bio", "slots"];
    allowed.forEach(k => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
    await req.user.save();
    res.json({ user: safe(req.user) });
  } catch (e) { next(e); }
});
module.exports = router;
