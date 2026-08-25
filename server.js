const express = require("express");
const path = require("path");
const fs = require("fs");
const { calculateDistribution } = require("./src/calculator");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/example", (req, res) => {
  const file = path.join(__dirname, "data", "example.json");
  res.json(JSON.parse(fs.readFileSync(file, "utf8")));
});

app.post("/api/calculate", (req, res) => {
  try {
    res.json(calculateDistribution(req.body));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`App running on http://localhost:${PORT}`);
});
