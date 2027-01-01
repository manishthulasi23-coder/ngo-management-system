const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Import model files from the root folder
const Donor = require("./donor");
const Volunteer = require("./volunteer");
const Campaign = require("./campaign");

const app = express();

app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("NGO Management Backend is Running!");
});

// DONOR API
app.get("/api/donors", async (req, res) => {
    try {
        res.json(await Donor.find());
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
            return res.status(404).json({ message: "Donor not found" });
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
            return res.status(404).json({ message: "Donor not found" });
        }

        res.json({ message: "Donor deleted" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// VOLUNTEER API
app.get("/api/volunteers", async (req, res) => {
    try {
        res.json(await Volunteer.find());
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
            return res.status(404).json({ message: "Volunteer not found" });
        }

        res.json(volunteer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.delete("/api/volunteers/:id", async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndDelete(req.params.id);

        if (!volunteer) {
            return res.status(404).json({ message: "Volunteer not found" });
        }

        res.json({ message: "Volunteer deleted" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// CAMPAIGN API
app.get("/api/campaigns", async (req, res) => {
    try {
        res.json(await Campaign.find());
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
            return res.status(404).json({ message: "Campaign not found" });
        }

        res.json(campaign);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.delete("/api/campaigns/:id", async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndDelete(req.params.id);

        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }

        res.json({ message: "Campaign deleted" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// START SERVER
const PORT = process.env.PORT || 5001;

if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing in environment variables.");
    process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error("MongoDB Connection Error:", err.message);
        process.exit(1);
    });
