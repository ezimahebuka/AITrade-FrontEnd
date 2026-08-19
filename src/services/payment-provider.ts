export type PaymentInitialization = {
  paymentUrl?: string;
  providerTransactionId?: string;
  instructions?: string[];
};

export type VerifiedPayment = {
  paymentReference: string;
  providerTransactionId: string;
  amount: number;
  currency: "NGN";
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
};

export interface PaymentProvider {
  initializePayment(input: {
    paymentReference: string;
    amount: number;
    currency: "NGN";
    userId: string;
    email: string;
  }): Promise<PaymentInitialization>;
  verifyPayment(paymentReference: string): Promise<VerifiedPayment>;
}

export class PaymentProviderNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentProviderNotConfiguredError";
  }
}

export const paymentProvider: PaymentProvider = {
  async initializePayment() {
    throw new PaymentProviderNotConfiguredError(
      "Naira payment provider is not configured.",
    );
  },
  async verifyPayment() {
    throw new PaymentProviderNotConfiguredError(
      "Naira payment provider is not configured.",
    );
  },
};

export function getNairaDepositFee() {
  const configuredFee = Number(process.env.NAIRA_DEPOSIT_FEE ?? 100);
  return Number.isFinite(configuredFee) && configuredFee >= 0
    ? configuredFee
    : 100;
}

export function getNairaDepositMinimum() {
  const configuredMinimum = Number(process.env.NAIRA_DEPOSIT_MINIMUM ?? 1000);
  return Number.isFinite(configuredMinimum) && configuredMinimum > 0
    ? configuredMinimum
    : 1000;
}
