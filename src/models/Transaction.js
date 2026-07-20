import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: "USD" },
  pair: { type: String, default: "" },
  side: { type: String, default: "" },
  profit: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  description: { type: String, default: "" },
  status: { type: String, default: "completed" },
});

export default mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);
