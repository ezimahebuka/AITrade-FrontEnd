import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BitEx AI — Algorithmic Trading Platform",
  description:
    "Institutional-grade algorithmic trading. Automate your strategies across crypto and forex markets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{
          background: "#0a0a0f",
          color: "#ffffff",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        }}
      >
        {children}
      </body>
    </html>
  );
}
