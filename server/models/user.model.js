import mongoose from "mongoose";
import { FREE_INTERVIEWS_ON_SIGNUP, LEGACY_CREDITS_PER_INTERVIEW } from "../services/entitlement.service.js";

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
    // (see services/entitlement.service.js). New accounts get FREE_INTERVIEWS_ON_SIGNUP.
    credits: {
        type: Number,
        default: FREE_INTERVIEWS_ON_SIGNUP * LEGACY_CREDITS_PER_INTERVIEW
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
    // When the user's recent interviews started; enforces the daily cap.
    recentStarts: {
        type: [Date],
        default: []
    },
    photoURL: {
        type: String,
        default: ""
    }

}, { timestamps: true })

const User = mongoose.model("User", userSchema)

export default User