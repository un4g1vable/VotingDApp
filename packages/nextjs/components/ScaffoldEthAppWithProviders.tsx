"use client";

import { Header } from "./Header";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

const client = new QueryClient();
export function ScaffoldEthAppWithProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={client}>
        <Header />
        <main>{children}</main>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
