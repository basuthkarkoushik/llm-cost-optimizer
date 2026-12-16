import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "LLM Cost Optimizer",
  description: "Find out how much you could save on your LLM API bill.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
