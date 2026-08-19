export type CryptoAsset = "BTC";
export type CryptoNetwork = "BITCOIN";

export type VerifiedCryptoTransaction = {
  transactionHash: string;
  providerTransactionId?: string;
  depositAddress: string;
  asset: CryptoAsset;
  network: CryptoNetwork;
  amount: number;
  confirmations: number;
};

export interface CryptoProvider {
  getDepositAddress(input: {
    asset: CryptoAsset;
    network: CryptoNetwork;
    userId: string;
    excludeAddresses?: string[];
  }): Promise<string>;
  verifyTransaction(input: {
    transactionHash: string;
    depositAddress: string;
    asset: CryptoAsset;
    network: CryptoNetwork;
  }): Promise<VerifiedCryptoTransaction>;
}

export class ProviderNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderNotConfiguredError";
  }
}

function isBitcoinAddress(address: string) {
  return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{20,90}$/.test(address);
}

export const cryptoProvider: CryptoProvider = {
  async getDepositAddress({ asset, network, excludeAddresses = [] }) {
    if (asset !== "BTC" || network !== "BITCOIN") {
      throw new ProviderNotConfiguredError(
        "Unsupported crypto asset or network.",
      );
    }

    const configuredAddresses = (
      process.env.BTC_DEPOSIT_ADDRESSES ||
      process.env.BTC_DEPOSIT_ADDRESS ||
      ""
    )
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean);
    const address = configuredAddresses.find(
      (candidate) =>
        isBitcoinAddress(candidate) && !excludeAddresses.includes(candidate),
    );
    if (!address) {
      throw new ProviderNotConfiguredError(
        "Bitcoin deposit address rotation is not configured with an available address.",
      );
    }
    return address;
  },

  async verifyTransaction() {
    throw new ProviderNotConfiguredError(
      "Bitcoin transaction verification is not configured.",
    );
  },
};
