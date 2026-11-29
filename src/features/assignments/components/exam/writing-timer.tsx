"use client";

import { useEffect } from "react";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";
import { ClockBadge } from "./clock-badge";

interface WritingTimerProps {
    className?: string;
    isSubmitted?: boolean;
}

export function WritingTimer({ className, isSubmitted }: WritingTimerProps) {
    const { elapsedTime, isTrackingTime, tickElapsedTime, startTimeTracking } =
        useAssignmentSessionStore();

    useEffect(() => {
        if (!isTrackingTime || isSubmitted) return;

        const interval = setInterval(() => {
            tickElapsedTime();
        }, 1000);

        return () => clearInterval(interval);
    }, [isTrackingTime, isSubmitted, tickElapsedTime]);

    // Auto-start tracking when component mounts and not submitted
    useEffect(() => {
        if (!isSubmitted && !isTrackingTime) {
            startTimeTracking();
        }
    }, [isSubmitted, isTrackingTime, startTimeTracking]);

    return (
        <ClockBadge
            label={isSubmitted ? "Recorded" : "Elapsed"}
            seconds={elapsedTime}
            isRunning={!isSubmitted && isTrackingTime}
            className={className}
        />
    );
}
