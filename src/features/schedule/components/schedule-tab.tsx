"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { addDays, addMonths, addWeeks, format } from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { ScheduleLesson } from "@/features/schedule/store/schedule.store";

// Dynamic import FullCalendar (MIT plugins only) to avoid SSR issues
const FullCalendar = dynamic(() => import("@fullcalendar/react").then((mod) => mod.default), {
    ssr: false,
    loading: () => (
        <div className="flex h-[560px] flex-col gap-3" aria-busy="true">
            <p role="status" className="sr-only">
                Loading calendar
            </p>
            <Skeleton className="h-10 w-full motion-reduce:animate-none" />
            <Skeleton className="flex-1 w-full rounded-xl motion-reduce:animate-none" />
        </div>
    )
});

interface ScheduleTabProps {
    lessons: ScheduleLesson[];
}

interface EventClickArg {
    event: {
        id: string;
        title: string;
        extendedProps: Record<string, unknown>;
    };
}

function getEventColor(type: string) {
    switch (type.toLowerCase()) {
        case "speaking":
            return { bg: "#3b82f6", border: "#2563eb", light: "#dbeafe" };
        case "writing":
            return { bg: "#10b981", border: "#059669", light: "#d1fae5" };
        case "reading":
            return { bg: "#f59e0b", border: "#d97706", light: "#fef3c7" };
        case "listening":
            return { bg: "#8b5cf6", border: "#7c3aed", light: "#ede9fe" };
        default:
            return { bg: "#6366f1", border: "#4f46e5", light: "#e0e7ff" };
    }
}

export function ScheduleTab({ lessons }: ScheduleTabProps) {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);
    const [anchorDate, setAnchorDate] = useState(() => new Date());
    const [viewType, setViewType] = useState<"month" | "week" | "day">("month");

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsClient(true);
    }, []);

    const calendarEvents = lessons.map((lesson) => {
        const skillLabel = lesson.type
            ? lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1).toLowerCase()
            : "";
        return {
            id: lesson.id,
            title: skillLabel
                ? `${skillLabel}: ${lesson.course} - ${lesson.title}`
                : `${lesson.course} - ${lesson.title}`,
            start: `${lesson.date}T${lesson.startTime}`,
            end: `${lesson.date}T${lesson.endTime}`,
            extendedProps: {
                type: lesson.type,
                skillLabel,
                instructor: lesson.instructor
            },
            backgroundColor: getEventColor(lesson.type).bg,
            borderColor: getEventColor(lesson.type).border
        };
    });

    const handleEventClick = (info: EventClickArg) => {
        router.push(`/lessons/${info.event.id}`);
    };

    const stepDate = (direction: -1 | 1) => {
        setAnchorDate((prev) => {
            if (viewType === "month") return addMonths(prev, direction);
            if (viewType === "week") return addWeeks(prev, direction);
            return addDays(prev, direction);
        });
    };

    const periodLabel =
        viewType === "month"
            ? format(anchorDate, "MMMM yyyy")
            : viewType === "week"
              ? `Week of ${format(anchorDate, "MMM d, yyyy")}`
              : format(anchorDate, "EEEE, MMM d, yyyy");

    return (
        <div className="flex flex-col gap-6">
            <Card className="p-4 sm:p-6 border rounded-xl min-w-0">
                {/* Custom Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                    <div className="min-w-0">
                        <h2 className="text-lg sm:text-xl font-semibold text-foreground flex items-center gap-2">
                            <CalendarIcon className="size-5 text-brand-accent shrink-0" aria-hidden="true" />
                            <span>Lesson Schedule</span>
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1 tabular-nums">
                            {periodLabel} — {lessons.length}{" "}
                            {lessons.length === 1 ? "lesson" : "lessons"} scheduled
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Period Navigation */}
                        <div className="flex items-center gap-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => stepDate(-1)}
                                aria-label={`Previous ${viewType}`}
                                className="size-9"
                            >
                                <ChevronLeft className="size-4" aria-hidden="true" />
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setAnchorDate(new Date())}
                                className="h-9 px-3"
                            >
                                Today
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => stepDate(1)}
                                aria-label={`Next ${viewType}`}
                                className="size-9"
                            >
                                <ChevronRight className="size-4" aria-hidden="true" />
                            </Button>
                        </div>

                        {/* View Toggle */}
                        <div
                            role="group"
                            aria-label="Calendar view"
                            className="flex items-center bg-muted rounded-lg p-1"
                        >
                            {(["month", "week", "day"] as const).map((view) => (
                                <button
                                    key={view}
                                    type="button"
                                    aria-pressed={viewType === view}
                                    onClick={() => setViewType(view)}
                                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all focus-visible:outline-2 focus-visible:outline-ring ${
                                        viewType === view
                                            ? "bg-background text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {view.charAt(0).toUpperCase() + view.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4 p-3 bg-muted/50 rounded-xl">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Lesson Types:
                    </span>
                    {[
                        { label: "Speaking", color: "bg-blue-500" },
                        { label: "Writing", color: "bg-emerald-500" },
                        { label: "Reading", color: "bg-amber-500" },
                        { label: "Listening", color: "bg-purple-500" }
                    ].map((item) => (
                        <span
                            key={item.label}
                            className="flex items-center gap-1.5 text-sm text-muted-foreground"
                        >
                            <span className={`size-2.5 rounded-full ${item.color}`} aria-hidden="true" />
                            {item.label}
                        </span>
                    ))}
                </div>

                {lessons.length === 0 && (
                    <div className="mb-4 rounded-lg border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                        No lessons are scheduled yet for your enrolled courses.
                    </div>
                )}

                {/* Calendar */}
                <div className="overflow-x-auto pb-1">
                    <div className="h-[620px] min-w-[640px] fc-custom">
                        {isClient && (
                            <FullCalendar
                                key={`${viewType}-${anchorDate.toISOString().slice(0, 10)}`}
                                initialDate={anchorDate}
                                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                                initialView={
                                    viewType === "month"
                                        ? "dayGridMonth"
                                        : viewType === "week"
                                          ? "timeGridWeek"
                                          : "timeGridDay"
                                }
                                headerToolbar={false}
                                events={calendarEvents}
                                height="100%"
                                editable={false}
                                selectable={false}
                                dayMaxEventRows={4}
                                weekends={true}
                                eventDisplay="block"
                                eventTimeFormat={{
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false
                                }}
                                slotMinTime="07:00:00"
                                slotMaxTime="22:00:00"
                                eventClick={handleEventClick}
                                eventClassNames="rounded-lg border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer text-xs font-medium"
                                dayHeaderClassNames="text-sm font-semibold text-muted-foreground py-2"
                                slotLabelClassNames="text-xs text-muted-foreground"
                                allDayClassNames="text-sm font-medium"
                            />
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
}
