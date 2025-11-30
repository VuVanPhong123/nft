"use client";

import { useState, useEffect } from 'react';

interface CountdownTimerProps {
  endTime: number;
  onEnd?: () => void;
}

export default function CountdownTimer({ endTime, onEnd }: CountdownTimerProps) {
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = Math.max(0, endTime - now);
      setRemainingTime(remaining);

      if (remaining === 0 && onEnd) {
        onEnd();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endTime, onEnd]);

  const formatTime = (seconds: number) => {
    if (seconds === 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return { days, hours, minutes, seconds: secs };
  };

  const time = formatTime(remainingTime);

  const TimeUnit = ({ value, label }: { value: number; label: string }) => (
    <div className="text-center">
      <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 shadow-inner border border-white/30">
        <div className="text-3xl font-bold text-white mb-1 drop-shadow-lg">
          {value.toString().padStart(2, '0')}
        </div>
        <div className="text-orange-200 text-sm font-semibold tracking-wide">{label}</div>
      </div>
    </div>
  );

  return (
    <div className="text-center">
      <div className="text-lg text-orange-200 font-bold mb-4 drop-shadow-lg flex items-center justify-center gap-2">
        <span className="text-xl">⏰</span>
        DRAW CLOSING IN
        <span className="text-xl">🔥</span>
      </div>
      <div className="flex justify-center gap-3">
        {time.days > 0 && <TimeUnit value={time.days} label="DAYS" />}
        <TimeUnit value={time.hours} label="HOURS" />
        <TimeUnit value={time.minutes} label="MINS" />
        <TimeUnit value={time.seconds} label="SECS" />
      </div>
    </div>
  );
}