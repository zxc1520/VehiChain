import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "viem";
import { sepolia } from "viem/chains";

export const config = getDefaultConfig({
    appName: "VehiChain",
    projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID!,
    chains: [sepolia],
    transports: {
        [sepolia.id]: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL),
    },
    ssr: true,
});