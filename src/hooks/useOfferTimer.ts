"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Returns a mutable ref with remaining time (ms) until next N-hour interval reset.
 * Does NOT trigger parent re-render every second.
 */
export function useOfferTimer(intervalHours: number = 2) {
  const timeRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const calculateTimeLeft = () => {
    const now = new Date();
    const currentHour = now.getHours();

    const nextResetHour = Math.ceil(currentHour / intervalHours) * intervalHours;
    const nextReset = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      nextResetHour % 24,
      0,
      0,
      0
    );

    if (nextReset <= now) {
      nextReset.setHours(nextReset.getHours() + intervalHours);
    }

    return nextReset.getTime() - now.getTime();
  };

  useEffect(() => {
    timeRef.current = calculateTimeLeft();

    intervalRef.current = setInterval(() => {
      timeRef.current = calculateTimeLeft(); // only update ref
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [intervalHours]);

  return timeRef; // no state, no re-render
}
