"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Clock, User } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ClassItem } from "@/features/lessons/store/class.store";
import { AttendanceStatus } from "@/generated/prisma/enums";
import { getSkillLabel, type BadgeVariant } from "@/shared/lib/ielts-badges";

interface ClassesTabProps {
    classes: ClassItem[];
}

const ATTENDANCE_CONFIG: Record<AttendanceStatus, { label: string; variant: BadgeVariant }> = {
    ATTENDED: {
        label: "Attended",
        variant: "secondary"
    },
    ABSENT: {
        label: "Absent",
        variant: "destructive"
    },
    EXCUSED: {
        label: "Excused",
        variant: "secondary"
    },
    SCHEDULED: {
        label: "Upcoming",
        variant: "outline"
    }
};

function AttendanceBadge({ status }: { status: AttendanceStatus }) {
    const config = ATTENDANCE_CONFIG[status] ?? ATTENDANCE_CONFIG.SCHEDULED;

    return <Badge variant={config.variant}>{config.label}</Badge>;
}

function AssignmentBadge({ label }: { label?: string | null }) {
    if (!label) return null;

    const isCompleted = label.includes("completed");

    return (
        <Badge variant={isCompleted ? "secondary" : "outline"}>
            Tasks: {label}
        </Badge>
    );
}

export function ClassesTab({ classes }: ClassesTabProps) {
    const upcomingCount = classes.filter(
        (cls) => cls.attendanceStatus === AttendanceStatus.SCHEDULED
    ).length;

    return (
        <Card className="p-4 sm:p-6 border rounded-xl min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">Upcoming Classes</h2>
                    <p className="text-sm text-muted-foreground">
                        {upcomingCount > 0
                            ? `${upcomingCount} upcoming ${upcomingCount === 1 ? "session" : "sessions"} scheduled`
                            : "Review your class sessions and open materials"}
                    </p>
                </div>
            </div>

            {classes.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                        No upcoming classes available right now.
                    </p>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/courses">Browse courses</Link>
                    </Button>
                </div>
            ) : (
                <ul className="flex flex-col gap-3">
                    {classes.map((cls, index) => {
                        const isNextUpcoming =
                            index === 0 && cls.attendanceStatus === AttendanceStatus.SCHEDULED;
                        return (
                            <li
                                key={cls.id}
                                className={`p-4 rounded-lg border min-w-0 transition-colors ${
                                    isNextUpcoming
                                        ? "border-primary/25 bg-primary/5"
                                        : "border-border bg-card hover:bg-muted/30"
                                }`}
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0 flex-1 flex flex-col gap-2">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {isNextUpcoming && (
                                                <Badge variant="default">Next class</Badge>
                                            )}
                                            {cls.skill && (
                                                <Badge variant="secondary">
                                                    {getSkillLabel(cls.skill)}
                                                </Badge>
                                            )}
                                            <AttendanceBadge
                                                status={cls.attendanceStatus as AttendanceStatus}
                                            />
                                            <AssignmentBadge label={cls.assignmentStatus} />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-foreground [overflow-wrap:anywhere]">
                                                <Link
                                                    href={`/lessons/${cls.id}`}
                                                    className="hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm"
                                                >
                                                    {cls.title}
                                                </Link>
                                            </h3>
                                            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                                                {cls.course}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground tabular-nums">
                                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                                <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                                {cls.date} ({cls.day})
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                                <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                                {cls.time}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 [overflow-wrap:anywhere]">
                                                <User className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                                {cls.instructor}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 sm:items-center">
                                        <Button
                                            asChild
                                            variant={isNextUpcoming ? "default" : "outline"}
                                            size="sm"
                                            className="w-full sm:w-auto"
                                        >
                                            <Link
                                                href={`/lessons/${cls.id}`}
                                                aria-label={`Open lesson: ${cls.title}`}
                                            >
                                                Open lesson
                                                <ArrowRight className="size-4" aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
