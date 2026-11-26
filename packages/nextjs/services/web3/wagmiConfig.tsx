import { hardhat } from "viem/chains";
import { createConfig, http } from "wagmi";

export const wagmiConfig = createConfig({
  chains: [hardhat],
  multiInjectedProviderDiscovery: true,
  ssr: true,
  transports: { [hardhat.id]: http("http://127.0.0.1:8545") },
});
