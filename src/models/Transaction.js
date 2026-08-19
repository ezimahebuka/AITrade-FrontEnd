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
  idempotencyKey: { type: String, unique: true, sparse: true },
  method: { type: String, default: "" },
  asset: { type: String, default: "" },
  network: { type: String, default: "" },
  fee: { type: Number, default: 0 },
  netAmount: { type: Number, default: 0 },
  depositAddress: { type: String, default: "" },
  transactionHash: { type: String, unique: true, sparse: true },
  paymentReference: { type: String, unique: true, sparse: true },
  providerTransactionId: { type: String, unique: true, sparse: true },
  confirmations: { type: Number, default: 0 },
  expiresAt: { type: Date },
  withdrawal: {
    method: { type: String, enum: ["BTC", "NGN"] },
    address: { type: String, default: "" },
    bankCode: { type: String, default: "" },
    bankName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    accountName: { type: String, default: "" },
    fee: { type: Number, default: 0 },
    totalDeducted: { type: Number, default: 0 },
    amountReceived: { type: Number, default: 0 },
  },
});

export default mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);
