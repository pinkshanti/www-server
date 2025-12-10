const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

// Ładowanie bazy
const db = new Database("./db.sqlite");

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ===================================================================
// GET /users – pobieranie wszystkich userów
// ===================================================================
app.get("/users", (req, res) => {
    try {
        const rows = db.prepare("SELECT * FROM users").all();

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "No users found"
            });
        }

        return res.json(rows);
    } catch (err) {
        return res.status(500).json({
            error: err.message
        });
    }
});

// ===================================================================
// POST /users – dodawanie usera
// ===================================================================
app.post("/users", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "Lack of name or email. Two parameters are required"
        });
    }

    try {
        const stmt = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
        stmt.run(name, email);

        return res.status(200).json({
            message: "Użytkownik dodany"
        });
    } catch (err) {
        return res.status(500).json({
            error: err.message
        });
    }
});

// ===================================================================
// GET /getUserById/:id – pobranie usera po ID
// ===================================================================
app.get("/getUserById/:id", (req, res) => {
    const { id } = req.params;

    try {
        const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);

        if (!row) {
            return res.status(404).json({
                message: "User of id " + id + " not found"
            });
        }

        return res.status(200).json(row);
    } catch (err) {
        return res.status(500).json({
            error: err.message
        });
    }
});

// Start serwera
app.listen(port, () => {
    console.log("Server running on port " + port);
});
