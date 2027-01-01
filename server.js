const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const Donor = require("./models/Donor");
const Volunteer = require("./models/Volunteer");
const Campaign = require("./models/Campaign");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// FRONTEND FILES
app.use(express.static(__dirname));

// HOME ROUTE
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// TEST ROUTE
app.get("/test", (req, res) => {
    res.status(200).send("NGO API WORKING!");
});

// SERVER STATUS
app.get("/api", (req, res) => {
    res.json({
        success: true,
        message: "NGO Management API is running!"
    });
});

// ===============================
// DONOR API
// ===============================

// GET ALL DONORS
app.get("/api/donors", async (req, res) => {
    try {
        const donors = await Donor.find();
        res.status(200).json(donors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ADD DONOR
app.post("/api/donors", async (req, res) => {
    try {
        const donor = await Donor.create(req.body);
        res.status(201).json(donor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE DONOR
app.put("/api/donors/:id", async (req, res) => {
    try {
        const donor = await Donor.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!donor) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        res.json(donor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE DONOR
app.delete("/api/donors/:id", async (req, res) => {
    try {
        const donor = await Donor.findByIdAndDelete(req.params.id);

        if (!donor) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        res.json({ message: "Donor deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ===============================
// VOLUNTEER API
// ===============================

// GET ALL VOLUNTEERS
app.get("/api/volunteers", async (req, res) => {
    try {
        const volunteers = await Volunteer.find();
        res.status(200).json(volunteers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ADD VOLUNTEER
app.post("/api/volunteers", async (req, res) => {
    try {
        const volunteer = await Volunteer.create(req.body);
        res.status(201).json(volunteer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE VOLUNTEER
app.put("/api/volunteers/:id", async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!volunteer) {
            return res.status(404).json({
                message: "Volunteer not found"
            });
        }

        res.json(volunteer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE VOLUNTEER
app.delete("/api/volunteers/:id", async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndDelete(req.params.id);

        if (!volunteer) {
            return res.status(404).json({
                message: "Volunteer not found"
            });
        }

        res.json({ message: "Volunteer deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ===============================
// CAMPAIGN API
// ===============================

// GET ALL CAMPAIGNS
app.get("/api/campaigns", async (req, res) => {
    try {
        const campaigns = await Campaign.find();
        res.status(200).json(campaigns);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ADD CAMPAIGN
app.post("/api/campaigns", async (req, res) => {
    try {
        const campaign = await Campaign.create(req.body);
        res.status(201).json(campaign);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE CAMPAIGN
app.put("/api/campaigns/:id", async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!campaign) {
            return res.status(404).json({
                message: "Campaign not found"
            });
        }

        res.json(campaign);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE CAMPAIGN
app.delete("/api/campaigns/:id", async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndDelete(req.params.id);

        if (!campaign) {
            return res.status(404).json({
                message: "Campaign not found"
            });
        }

        res.json({ message: "Campaign deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ===============================
// UNKNOWN API ROUTES
// ===============================

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
        path: req.originalUrl
    });
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 5001;

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing in environment variables");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Frontend and Backend are ready!");
        });

    } catch (err) {
        console.error("Server Startup Error:", err.message);
        process.exit(1);
    }
}

startServer();
