/* ============================================================
   PharmaStock - Serveur Node.js
   Compatible avec l'application PharmaStock v4.x
   ============================================================ */

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8787;
const DATA_FILE = path.join(__dirname, "data.json");

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ── Chargement des données ──────────────────────────────────
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      version: 1,
      updatedAt: new Date().toISOString(),
      settings: { pharmName: "", pharmacist: "" },
      medications: [],
      users: [
        {
          id: 1,
          username: "admin",
          password: "admin123",
          role: "admin",
          displayName: "Administrateur",
          createdAt: Date.now(),
        },
      ],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveData(data) {
  data.version = (data.version || 0) + 1;
  data.updatedAt = new Date().toISOString();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ── Santé du serveur ────────────────────────────────────────
app.get("/api/health", (req, res) => {
  const data = loadData();
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

app.get("/api/version", (req, res) => {
  const data = loadData();
  res.json({ version: data.version, updatedAt: data.updatedAt });
});

// ── Authentification ────────────────────────────────────────
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const data = loadData();
  const user = data.users.find(
    (u) => u.username === (username || "").toLowerCase() && u.password === password
  );
  if (!user) return res.status(401).json({ error: "Identifiant ou mot de passe incorrect" });
  res.json({ user, version: data.version, updatedAt: data.updatedAt });
});

// ── Utilisateurs ────────────────────────────────────────────
app.get("/api/users", (req, res) => {
  const data = loadData();
  res.json({ items: data.users, version: data.version, updatedAt: data.updatedAt });
});

app.post("/api/users", (req, res) => {
  const data = loadData();
  const { username, password, role, displayName } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Identifiant et mot de passe obligatoires" });
  if (data.users.find((u) => u.username === username.toLowerCase()))
    return res.status(409).json({ error: "Nom d'utilisateur déjà utilisé" });
  const newUser = {
    id: Date.now(),
    username: username.toLowerCase(),
    password,
    role: role || "worker",
    displayName: displayName || "",
    createdAt: Date.now(),
  };
  data.users.push(newUser);
  saveData(data);
  res.json({ item: newUser, version: data.version, updatedAt: data.updatedAt });
});

app.put("/api/users/:id", (req, res) => {
  const data = loadData();
  const id = parseInt(req.params.id);
  const index = data.users.findIndex((u) => u.id === id);
  if (index < 0) return res.status(404).json({ error: "Utilisateur introuvable" });
  data.users[index] = { ...data.users[index], ...req.body, id };
  saveData(data);
  res.json({ item: data.users[index], version: data.version, updatedAt: data.updatedAt });
});

app.delete("/api/users/:id", (req, res) => {
  const data = loadData();
  const id = parseInt(req.params.id);
  data.users = data.users.filter((u) => u.id !== id);
  saveData(data);
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

// ── Médicaments ─────────────────────────────────────────────
app.get("/api/medications", (req, res) => {
  const data = loadData();
  res.json({ items: data.medications, version: data.version, updatedAt: data.updatedAt });
});

app.post("/api/medications", (req, res) => {
  const data = loadData();
  const med = {
    ...req.body,
    id: Date.now(),
    addedAt: Date.now(),
  };
  data.medications.push(med);
  saveData(data);
  res.json({ item: med, version: data.version, updatedAt: data.updatedAt });
});

app.put("/api/medications/:id", (req, res) => {
  const data = loadData();
  const id = parseInt(req.params.id);
  const index = data.medications.findIndex((m) => m.id === id);
  if (index < 0) return res.status(404).json({ error: "Médicament introuvable" });
  data.medications[index] = { ...data.medications[index], ...req.body, id, updatedAt: Date.now() };
  saveData(data);
  res.json({ item: data.medications[index], version: data.version, updatedAt: data.updatedAt });
});

app.delete("/api/medications/:id", (req, res) => {
  const data = loadData();
  const id = parseInt(req.params.id);
  data.medications = data.medications.filter((m) => m.id !== id);
  saveData(data);
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

app.post("/api/reset-medications", (req, res) => {
  const data = loadData();
  data.medications = [];
  saveData(data);
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

// ── Paramètres ──────────────────────────────────────────────
app.get("/api/config", (req, res) => {
  const data = loadData();
  res.json({ settings: data.settings, version: data.version, updatedAt: data.updatedAt });
});

app.put("/api/config/:key", (req, res) => {
  const data = loadData();
  data.settings[req.params.key] = req.body.value;
  saveData(data);
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

// ── Export / Import ─────────────────────────────────────────
app.get("/api/export", (req, res) => {
  const data = loadData();
  res.json({
    version: "4.0-remote",
    exportedAt: new Date().toISOString(),
    settings: data.settings,
    medications: data.medications,
  });
});

app.post("/api/import", (req, res) => {
  const data = loadData();
  const imported = req.body;
  if (!imported || !Array.isArray(imported.medications))
    return res.status(400).json({ error: "Format invalide" });
  data.medications = imported.medications.map((m, i) => ({
    ...m,
    id: m.id || Date.now() + i,
  }));
  if (imported.settings) {
    data.settings = { ...data.settings, ...imported.settings };
  }
  saveData(data);
  res.json({ ok: true, version: data.version, updatedAt: data.updatedAt });
});

// ── Démarrage ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ PharmaStock serveur lancé sur le port ${PORT}`);
});
