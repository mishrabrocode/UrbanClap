require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Category = require("../models/Category");
const Service = require("../models/Service");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/urbanclap");
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Service.deleteMany({})]);
  const pass = await bcrypt.hash("password123", 12);
  const [admin, customer, p1, p2, pending] = await User.create([
    { name: "Demo Admin", email: "admin@urbanclap.app", password: pass, role: "admin", status: "active" },
    { name: "Demo Customer", email: "customer@urbanclap.app", password: pass, phone: "0812 1111 2222", role: "customer", status: "active" },
    { name: "Budi Santoso", email: "provider@urbanclap.app", password: pass, phone: "0812 3333 4444", role: "provider", status: "approved", bio: "Electrician and cleaner with 8 years in Surabaya." },
    { name: "Sari Wulandari", email: "sari@urbanclap.app", password: pass, role: "provider", status: "approved", bio: "Pest control, massage and grooming at your home." },
    { name: "Rina Wijaya", email: "rina@urbanclap.app", password: pass, role: "provider", status: "pending", bio: "AC technician waiting for verification." }
  ]);
  const cats = await Category.create([
    { name: "Home cleaning", icon: "⌂", description: "Regular and deep cleaning" },
    { name: "Electrical work", icon: "⚡", description: "Repairs and installations" },
    { name: "AC servicing", icon: "❄", description: "Maintenance and repair" },
    { name: "Pest control", icon: "✳", description: "Home pest treatment" },
    { name: "Home massage", icon: "✦", description: "At-home wellness" },
    { name: "Haircut & spa", icon: "✂", description: "Beauty and grooming" }
  ]);
  await Service.create([
    { provider: p1._id, category: cats[0]._id, name: "Deep home cleaning", price: 350000, description: "Full-house cleaning, 4 hours, supplies included." },
    { provider: p1._id, category: cats[1]._id, name: "Wiring repair", price: 180000, description: "Fault finding and repair, parts quoted on site." },
    { provider: p1._id, category: cats[2]._id, name: "AC cleaning, per unit", price: 120000, description: "Indoor unit wash and filter cleaning." },
    { provider: p2._id, category: cats[3]._id, name: "Home pest treatment", price: 300000, description: "Treatment for ants, cockroaches and termites." },
    { provider: p2._id, category: cats[4]._id, name: "60-minute home massage", price: 200000, description: "Relaxing full-body massage at home." },
    { provider: p2._id, category: cats[5]._id, name: "Haircut at home", price: 90000, description: "Haircut and grooming, tools provided." }
  ]);
  console.log("Seed complete. Demo accounts use password: password123");
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
