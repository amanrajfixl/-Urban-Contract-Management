import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { hardhat, sepolia, mainnet } from 'wagmi/chains';

const projectId = '278a972713f1dcabeb96a1a8e94dbfaf';

export const config = getDefaultConfig({
  appName: 'Urban Contract Management',
  projectId: projectId,
  chains: [hardhat, sepolia, mainnet],
  ssr: false,
});
