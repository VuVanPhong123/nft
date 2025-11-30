export const getLotteryStatus = (startTime: number, endTime: number): string => {
  const now = Math.floor(Date.now() / 1000);
  if (now < startTime) return 'upcoming';
  if (now >= startTime && now <= endTime) return 'open';
  return 'closed';
};

export const calculateRemainingTime = (endTime: number): number => {
  const now = Math.floor(Date.now() / 1000);
  return Math.max(0, endTime - now);
};