import { Clock } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export function formatClockDuration(seconds: number): string {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(safeSeconds / 3600);
    const mins = Math.floor((safeSeconds % 3600) / 60);
    const secs = safeSeconds % 60;

    if (hours > 0) {
        return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }

    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

interface ClockBadgeProps {
    label: string;
    seconds: number;
    tone?: "default" | "danger";
    isRunning?: boolean;
    pulseIndicator?: boolean;
    className?: string;
}

export function ClockBadge({
    label,
    seconds,
    tone = "default",
    isRunning = false,
    pulseIndicator = false,
    className
}: ClockBadgeProps) {
    const formattedTime = formatClockDuration(seconds);
    const isDanger = tone === "danger";

    return (
        <div
            role="timer"
            aria-label={`${label}: ${formattedTime}`}
            className={cn(
                "inline-flex h-9 items-center gap-2.5 rounded-lg border px-3 text-sm transition-colors",
                isDanger
                    ? "border-status-danger-border bg-status-danger-bg text-status-danger-fg"
                    : "border-border bg-card text-foreground",
                className
            )}
        >
            <div className="flex items-center gap-1.5">
                {pulseIndicator ? (
                    <span
                        className="size-2 shrink-0 rounded-full bg-status-danger-accent animate-pulse motion-reduce:animate-none"
                        aria-hidden="true"
                    />
                ) : (
                    <Clock
                        className={cn(
                            "size-3.5 shrink-0",
                            isDanger
                                ? "text-status-danger-fg"
                                : isRunning
                                  ? "text-brand-accent"
                                  : "text-muted-foreground"
                        )}
                        aria-hidden="true"
                    />
                )}
                <span
                    className={cn(
                        "text-xs font-medium whitespace-nowrap",
                        isDanger ? "text-status-danger-fg" : "text-muted-foreground"
                    )}
                >
                    {label}
                </span>
            </div>

            <span
                className={cn(
                    "h-3.5 w-px shrink-0",
                    isDanger ? "bg-status-danger-border" : "bg-border"
                )}
                aria-hidden="true"
            />

            <span
                className={cn(
                    "font-mono text-sm font-semibold tabular-nums leading-none",
                    isDanger ? "text-status-danger-fg" : "text-foreground"
                )}
            >
                {formattedTime}
            </span>
        </div>
    );
}
