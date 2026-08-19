import mongoose from "mongoose";

const brokerSchema = new mongoose.Schema({
  id: String,
  name: String,
  status: String,
});

const walletSchema = new mongoose.Schema({
  id: String,
  name: String,
  status: String,
});

const referralSchema = new mongoose.Schema({
  email: String,
  name: String,
  joinedAt: Date,
});

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  referralCode: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  status: { type: String, default: "active" },
  verified: { type: Boolean, default: false },
  demoBalance: { type: Number, default: 10000 },
  liveBalance: { type: Number, default: 0 },
  balances: {
    btc: { type: Number, default: 0 },
    ngn: { type: Number, default: 0 },
  },
  bankAccount: {
    bankCode: { type: String, default: "" },
    bankName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    accountName: { type: String, default: "" },
    verified: { type: Boolean, default: false },
  },
  twoFactorEnabled: { type: Boolean, default: false },
  lastPasswordChange: { type: Date },
  identityVerified: { type: Boolean, default: false },
  identityVerifiedAt: { type: Date },
  referralEarnings: { type: Number, default: 0 },
  referrals: { type: [referralSchema], default: [] },
  connectedBrokers: { type: [brokerSchema], default: [] },
  connectedWallets: { type: [walletSchema], default: [] },
  withdrawalLimits: {
    daily: { type: Number, default: 10000 },
    monthly: { type: Number, default: 50000 },
  },
  accountManager: {
    name: { type: String, default: "" },
    channel: { type: String, default: "" },
  },
  language: {
    code: { type: String, default: "en" },
    name: { type: String, default: "English" },
  },
});

export default mongoose.models.User || mongoose.model("User", userSchema);
