import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        required: true
    },
    // Legacy balance: converted to free interviews the first time they're read
    // (see services/entitlement.service.js). New accounts start at 100 = 2 interviews.
    credits: {
        type: Number,
        default: 100
    },
    // No default, so users created before passes migrate from credits.
    freeInterviewsLeft: {
        type: Number
    },
    passType: {
        type: String,
        enum: ["day", "week", "month", null],
        default: null
    },
    passExpiresAt: {
        type: Date,
        default: null
    },
    photoURL: {
        type: String,
        default: ""
    }

}, { timestamps: true })

const User = mongoose.model("User", userSchema)

export default User