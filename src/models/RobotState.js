import mongoose from "mongoose";

const robotStateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  active: { type: Boolean, default: false },
  strategy: { type: String, required: true },
  amount: { type: Number, required: true, default: 0 },
  accountType: { type: String, default: "DEMO" },
  pair: { type: String, default: "" },
  side: { type: String, default: "BUY" },
  profitIntervalMinutes: { type: Number, default: 5 },
  targetReturnPercent: { type: Number, default: 0 },
  totalProfit: { type: Number, default: 0 },
  startedAt: { type: Date },
  endsAt: { type: Date },
  lastTickAt: { type: Date },
  nextTickAt: { type: Date },
  status: { type: String, default: "idle" },
});

export default mongoose.models.RobotState ||
  mongoose.model("RobotState", robotStateSchema);
