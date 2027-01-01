const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    target: {
        type: Number,
        required: true
    },
    collected: {
        type: Number,
        default: 0
    },
    date: {
        type: Date
    },
    status: {
        type: String,
        enum: ["Upcoming", "Active", "Completed"],
        default: "Upcoming"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Campaign", campaignSchema);