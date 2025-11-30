export const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatETH = (amount: number): string => {
  return `${amount} ETH`;
};

export const formatTime = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleString();
};