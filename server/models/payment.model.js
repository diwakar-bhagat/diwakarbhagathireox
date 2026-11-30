import mongoose from "mongoose"

const paymentSchema = new mongoose.Schema({
     userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planId: String,
    passType: String,
    amount: Number,
    credits: Number,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
    },
    creditsGranted: {
      type: Boolean,
      default: false,
    },
    webhookEventIds: {
      type: [String],
      default: [],
    },
    lastWebhookAt: Date,
},{timestamps:true})

const Payment = mongoose.model("Payment",paymentSchema)

export default Payment
