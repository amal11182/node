const express = require("express");
const app     = express();
const PORT    = 3000;

// ── Template engine ──────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", "./views");

// ── Static files (CSS) ───────────────────────────────────────
app.use(express.static("public"));

// ── Custom Middleware: Working Hours ─────────────────────────
// Available Monday–Friday, 09:00–17:00 only
function workingHoursMiddleware(req, res, next) {
  const now     = new Date();
  const day     = now.getDay();   // 0 = Sunday … 6 = Saturday
  const hour    = now.getHours(); // 0–23

  const isWeekday      = day >= 1 && day <= 5;          // Mon–Fri
  const isWorkingHour  = hour >= 9 && hour < 17;        // 09:00–16:59

  if (isWeekday && isWorkingHour) {
    next(); // ✅ access granted
  } else {
    // ❌ outside working hours → render closed page
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    res.status(503).render("closed", {
      day:  days[day],
      hour: now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    });
  }
}

// Apply middleware to all routes
app.use(workingHoursMiddleware);

// ── Routes ───────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.render("home", { page: "home" });
});

app.get("/services", (req, res) => {
  res.render("services", { page: "services" });
});

app.get("/contact", (req, res) => {
  res.render("contact", { page: "contact" });
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`⏰ Available Mon–Fri, 09:00–17:00`);
});
