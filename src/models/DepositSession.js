import mongoose from "mongoose";

const depositSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionId: { type: String, required: true, unique: true },
    asset: { type: String, enum: ["BTC"], required: true },
    network: { type: String, enum: ["BITCOIN"], required: true },
    depositAddress: { type: String, required: true },
    status: {
      type: String,
      enum: [
        "ACTIVE",
        "EXPIRED",
        "PENDING",
        "CONFIRMING",
        "COMPLETED",
        "FAILED",
      ],
      default: "ACTIVE",
    },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

depositSessionSchema.index({ userId: 1, status: 1 });
depositSessionSchema.index({ depositAddress: 1, asset: 1, network: 1 });

export default mongoose.models.DepositSession ||
  mongoose.model("DepositSession", depositSessionSchema);
