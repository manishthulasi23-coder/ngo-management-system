const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

// Import model files from root folder
const Donor = require("./donor");
const Volunteer = require("./volunteer");
const Campaign = require("./campaign");

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch(err => {
        console.error("MongoDB Error:", err.message);
    });

// API Status
app.get("/api", (req, res) => {
    res.json({
        success: true,
        message: "NGO Management API is running!"
    });
});

// DONOR APIs

app.get("/api/donors", async (req, res) => {
    try {
        const donors = await Donor.find().sort({ createdAt: -1 });
        res.json(donors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/donors", async (req, res) => {
    try {
        const donor = await Donor.create(req.body);
        res.status(201).json(donor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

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

app.delete("/api/donors/:id", async (req, res) => {
    try {
        const donor = await Donor.findByIdAndDelete(req.params.id);

        if (!donor) {
            return res.status(404).json({
                message: "Donor not found"
            });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// VOLUNTEER APIs

app.get("/api/volunteers", async (req, res) => {
    try {
        const volunteers = await Volunteer.find().sort({
            createdAt: -1
        });

        res.json(volunteers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/volunteers", async (req, res) => {
    try {
        const volunteer = await Volunteer.create(req.body);
        res.status(201).json(volunteer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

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

app.delete("/api/volunteers/:id", async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndDelete(
            req.params.id
        );

        if (!volunteer) {
            return res.status(404).json({
                message: "Volunteer not found"
            });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// CAMPAIGN APIs

app.get("/api/campaigns", async (req, res) => {
    try {
        const campaigns = await Campaign.find().sort({
            createdAt: -1
        });

        res.json(campaigns);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post("/api/campaigns", async (req, res) => {
    try {
        const campaign = await Campaign.create(req.body);
        res.status(201).json(campaign);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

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

app.delete("/api/campaigns/:id", async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndDelete(
            req.params.id
        );

        if (!campaign) {
            return res.status(404).json({
                message: "Campaign not found"
            });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
