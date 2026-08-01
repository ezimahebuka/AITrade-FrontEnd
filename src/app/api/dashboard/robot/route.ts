import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import getUserFromRequest from "@/lib/auth";
import RobotState from "@/models/RobotState";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { broadcastEvent } from "@/lib/sse";

const STRATEGIES = {
  scalping: { minReturn: 8, maxReturn: 14, minAmount: 100 },
  swing: { minReturn: 15, maxReturn: 30, minAmount: 500 },
  grid: { minReturn: 5, maxReturn: 12, minAmount: 250 },
};

const MARKET_PAIRS = [
  "BTC/USD",
  "ETH/USD",
  "EUR/USD",
  "GBP/USD",
  "SOL/USD",
  "XRP/USD",
  "LTC/USD",
  "ADA/USD",
];

function pickRandomPair() {
  return MARKET_PAIRS[Math.floor(Math.random() * MARKET_PAIRS.length)];
}

function pickRandomSide() {
  return Math.random() > 0.5 ? "BUY" : "SELL";
}

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createProfitEventAmount(amount: number, strategyId: string) {
  const strategy =
    STRATEGIES[strategyId as keyof typeof STRATEGIES] || STRATEGIES.scalping;
  const totalPercent =
    randomBetween(strategy.minReturn, strategy.maxReturn) / 100;
  const totalTicks = Math.floor((24 * 60) / 5);
  const averageProfit = (amount * totalPercent) / totalTicks;
  return parseFloat((averageProfit * randomBetween(0.8, 1.2)).toFixed(2));
}

interface RobotStateDoc {
  active: boolean;
  accountType: string;
  nextTickAt?: string | Date | null;
  startedAt: string | Date;
  lastTickAt?: string | Date | null;
  profitIntervalMinutes: number;
  endsAt: string | Date;
  amount: number;
  strategy: string;
  userId: string;
  pair: string;
  side: string;
  totalProfit: number;
  status: string;
  save: () => Promise<void>;
}

async function syncRobotState(robotState: RobotStateDoc) {
  const now = new Date();
  if (!robotState.active) {
    return robotState;
  }

  const userDoc = await User.findById(robotState.userId);
  if (!userDoc) {
    return robotState;
  }

  const balanceKey =
    robotState.accountType === "LIVE" ? "liveBalance" : "demoBalance";
  if (typeof userDoc[balanceKey] !== "number") {
    userDoc[balanceKey] = 0;
  }

  let nextTickAt = robotState.nextTickAt
    ? new Date(robotState.nextTickAt)
    : new Date(robotState.startedAt);

  const lastTickAt = robotState.lastTickAt
    ? new Date(robotState.lastTickAt)
    : null;

  if (lastTickAt && nextTickAt.getTime() <= lastTickAt.getTime()) {
    nextTickAt = new Date(
      lastTickAt.getTime() + robotState.profitIntervalMinutes * 60 * 1000,
    );
  }

  const events = [];

  const endsAt = new Date(robotState.endsAt);

  while (
    nextTickAt.getTime() <= now.getTime() &&
    nextTickAt.getTime() <= endsAt.getTime()
  ) {
    const profit = createProfitEventAmount(
      robotState.amount,
      robotState.strategy,
    );
    // create a pending profit event (visible in UI) but do not credit user balance yet
    const tx = await Transaction.create({
      userId: robotState.userId,
      type: "robot-profit",
      amount: robotState.amount,
      currency: "USD",
      pair: robotState.pair,
      side: robotState.side,
      profit,
      description: `Robot profit for ${robotState.pair}`,
      date: nextTickAt,
      status: "pending",
    });

    // accumulate profit in robot state but do not update user balance until settlement
    robotState.totalProfit += profit;
    robotState.lastTickAt = nextTickAt;
    nextTickAt = new Date(
      robotState.lastTickAt.getTime() +
        robotState.profitIntervalMinutes * 60 * 1000,
    );
    events.push(tx);
  }

  if (nextTickAt.getTime() > endsAt.getTime()) {
    // settlement: mark robot completed, credit principal + accumulated profit
    robotState.active = false;
    robotState.status = "completed";
    robotState.nextTickAt = null;

    const totalProfit = Number(robotState.totalProfit ?? 0);
    userDoc[balanceKey] =
      Number(userDoc[balanceKey] ?? 0) + robotState.amount + totalProfit;

    // mark any pending robot-profit transactions for this robot period as completed
    await Transaction.updateMany(
      {
        userId: robotState.userId,
        type: "robot-profit",
        status: "pending",
        date: { $gte: robotState.startedAt, $lte: robotState.endsAt },
      },
      { $set: { status: "completed" } },
    );
  } else {
    robotState.nextTickAt = nextTickAt;
    robotState.status = "running";
  }

  await Promise.all([robotState.save(), userDoc.save()]);
  try {
    broadcastEvent("user-update", {
      userId: String(userDoc._id),
      demoBalance: userDoc.demoBalance,
      liveBalance: userDoc.liveBalance,
      robotState: {
        active: robotState.active,
        status: robotState.status,
        totalProfit: robotState.totalProfit,
      },
    });
  } catch (e) {
    // ignore
  }
  return robotState;
}

export async function GET(request: Request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    let robotState = await RobotState.findOne({ userId: user._id });
    if (robotState && robotState.active) {
      robotState = await syncRobotState(robotState);
    }

    return NextResponse.json({ robotState });
  } catch (error) {
    console.error("Robot GET error:", error);
    return NextResponse.json(
      { error: "Unable to load robot status." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const action = body.action;

    let robotState = await RobotState.findOne({ userId: user._id });
    if (!robotState) {
      robotState = new RobotState({ userId: user._id });
    }

    if (action === "start") {
      if (robotState.active) {
        return NextResponse.json(
          { error: "Robot is already running." },
          { status: 400 },
        );
      }

      const strategyId = body.strategy || "scalping";
      const strategy = STRATEGIES[strategyId as keyof typeof STRATEGIES];
      const amount = Number(body.amount ?? 0);
      const accountType = body.accountType === "LIVE" ? "LIVE" : "DEMO";

      if (!strategy) {
        return NextResponse.json(
          { error: "Invalid strategy." },
          { status: 400 },
        );
      }
      if (!amount || amount < strategy.minAmount) {
        return NextResponse.json(
          {
            error: `Minimum trade amount for ${strategyId} is $${strategy.minAmount}.`,
          },
          { status: 400 },
        );
      }

      const userDoc = await User.findById(user._id);
      if (!userDoc) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }

      const balanceAvailable =
        accountType === "LIVE"
          ? Number(userDoc.liveBalance ?? 0)
          : Number(userDoc.demoBalance ?? 0);

      if (balanceAvailable < amount) {
        return NextResponse.json(
          {
            error: `Insufficient ${accountType.toLowerCase()} balance.`,
          },
          { status: 400 },
        );
      }

      if (accountType === "LIVE") {
        userDoc.liveBalance = balanceAvailable - amount;
      } else {
        userDoc.demoBalance = balanceAvailable - amount;
      }

      const pair = pickRandomPair();
      const side = pickRandomSide();
      const now = new Date();
      await userDoc.save();
      await Transaction.create({
        userId: user._id,
        type: "robot-reserve",
        amount: -amount,
        currency: "USD",
        pair,
        side,
        profit: 0,
        description: `Reserved ${accountType} trade amount for robot`,
        date: now,
        status: "completed",
      });

      const nextTickAt = new Date(now.getTime() + 5 * 60 * 1000);
      const targetReturnPercent = randomBetween(
        strategy.minReturn,
        strategy.maxReturn,
      );

      robotState.active = true;
      robotState.strategy = strategyId;
      robotState.amount = amount;
      robotState.accountType = accountType;
      robotState.pair = pair;
      robotState.side = side;
      robotState.profitIntervalMinutes = 5;
      robotState.targetReturnPercent = targetReturnPercent;
      robotState.totalProfit = 0;
      robotState.startedAt = now;
      robotState.endsAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      robotState.lastTickAt = now;
      robotState.nextTickAt = nextTickAt;
      robotState.status = "running";

      await robotState.save();
      try {
        broadcastEvent("user-update", {
          userId: String(user._id),
          demoBalance: userDoc.demoBalance,
          liveBalance: userDoc.liveBalance,
          robotState: {
            active: robotState.active,
            status: robotState.status,
            amount: robotState.amount,
          },
        });
      } catch (e) {
        /* ignore */
      }
      return NextResponse.json({ robotState });
    }

    if (action === "stop") {
      if (!robotState.active) {
        return NextResponse.json(
          { error: "Robot is not running." },
          { status: 400 },
        );
      }

      const userDoc = await User.findById(user._id);
      if (userDoc) {
        const balanceKey =
          robotState.accountType === "LIVE" ? "liveBalance" : "demoBalance";
        // return the reserved principal when user stops the robot
        userDoc[balanceKey] =
          Number(userDoc[balanceKey] ?? 0) + robotState.amount;
        await userDoc.save();

        // cancel any pending profit events for this run (they won't be credited)
        await Transaction.updateMany(
          {
            userId: user._id,
            type: "robot-profit",
            status: "pending",
            date: { $gte: robotState.startedAt, $lte: robotState.endsAt },
          },
          { $set: { status: "cancelled" } },
        );
      }

      robotState.active = false;
      robotState.status = "stopped";
      robotState.nextTickAt = null;
      await robotState.save();
      try {
        // broadcast balance return/cancelled profits
        broadcastEvent("user-update", {
          userId: String(user._id),
          demoBalance: userDoc?.demoBalance,
          liveBalance: userDoc?.liveBalance,
          robotState: { active: robotState.active, status: robotState.status },
        });
      } catch (e) {
        /* ignore */
      }
      return NextResponse.json({ robotState });
    }

    return NextResponse.json(
      { error: "Invalid robot action." },
      { status: 400 },
    );
  } catch (error) {
    console.error("Robot POST error:", error);
    return NextResponse.json(
      { error: "Unable to update robot state." },
      { status: 500 },
    );
  }
}
