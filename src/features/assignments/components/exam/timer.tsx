"use client";

import { useEffect } from "react";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";
import { ClockBadge } from "./clock-badge";

interface TimerProps {
    className?: string;
}

export function Timer({ className }: TimerProps) {
    const { timeRemaining, isTimerRunning, tickTimer } = useAssignmentSessionStore();

    useEffect(() => {
        if (!isTimerRunning || timeRemaining <= 0) return;

        const interval = setInterval(() => {
            tickTimer();
        }, 1000);

        return () => clearInterval(interval);
    }, [isTimerRunning, timeRemaining, tickTimer]);

    const isLowTime = timeRemaining <= 30 && timeRemaining > 0;
    const isTimeUp = timeRemaining <= 0;

    if (timeRemaining <= 0 && !isTimerRunning) return null;

    return (
        <ClockBadge
            label={isTimeUp ? "Time up" : "Remaining"}
            seconds={timeRemaining}
            tone={isLowTime || isTimeUp ? "danger" : "default"}
            isRunning={isTimerRunning && !isTimeUp}
            pulseIndicator={isLowTime}
            className={className}
        />
    );
}
