"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useScheduleStore } from "@/features/schedule/store/schedule.store";
import { useClassStore } from "@/features/lessons/store/class.store";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Calendar, BookOpen, RotateCcw } from "lucide-react";
import { ScheduleTab } from "@/features/schedule/components/schedule-tab";
import { ClassesTab } from "@/features/schedule/components/classes-tab";

function ScheduleTabSkeleton({ variant }: { variant: "schedule" | "list" }) {
    return (
        <Card className="p-4 sm:p-6 border rounded-xl" aria-busy="true">
            <p role="status" className="sr-only">
                Loading {variant === "schedule" ? "schedule" : "content"}
            </p>
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Skeleton className="h-6 w-44 motion-reduce:animate-none" />
                    <Skeleton className="h-9 w-48 motion-reduce:animate-none" />
                </div>
                {variant === "schedule" ? (
                    <Skeleton className="h-[540px] w-full rounded-xl motion-reduce:animate-none" />
                ) : (
                    <div className="flex flex-col gap-3">
                        {[1, 2, 3].map((row) => (
                            <Skeleton
                                key={row}
                                className="h-24 w-full rounded-lg motion-reduce:animate-none"
                            />
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
}

function ScheduleViews() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const activeTab = searchParams.get("tab") === "classes" ? "classes" : "schedule";
    const {
        lessons,
        isLoading: scheduleLoading,
        error: scheduleError,
        fetchSchedule
    } = useScheduleStore();
    const {
        classes,
        isLoading: classesLoading,
        error: classesError,
        fetchClasses
    } = useClassStore();
    useEffect(() => {
        if (activeTab === "classes") void fetchClasses();
        else void fetchSchedule();
    }, [activeTab, fetchClasses, fetchSchedule]);

    return (
        <div className="mx-auto w-full max-w-6xl flex flex-col gap-6 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    Schedule
                </h1>
                <p className="mt-1.5 text-sm text-text-primary sm:text-base">
                    See when your classes meet and open the lesson for each session.
                </p>
            </header>

            <Tabs
                value={activeTab}
                onValueChange={(value) => {
                    const params = new URLSearchParams(searchParams.toString());
                    if (value === "schedule") params.delete("tab");
                    else params.set("tab", value);
                    const query = params.toString();
                    router.push(query ? `/schedule?${query}` : "/schedule", { scroll: false });
                }}
            >
                <TabsList aria-label="Schedule view" className="mb-4 grid w-full max-w-xs grid-cols-2">
                    <TabsTrigger value="schedule" className="gap-1.5 px-2 text-xs sm:gap-2 sm:px-3 sm:text-sm">
                        <Calendar className="size-3.5 sm:size-4 shrink-0" aria-hidden="true" />
                        <span>Calendar</span>
                    </TabsTrigger>
                    <TabsTrigger value="classes" className="gap-1.5 px-2 text-xs sm:gap-2 sm:px-3 sm:text-sm">
                        <BookOpen className="size-3.5 sm:size-4 shrink-0" aria-hidden="true" />
                        <span>Classes</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="schedule">
                    {scheduleLoading ? (
                        <ScheduleTabSkeleton variant="schedule" />
                    ) : scheduleError ? (
                        <Alert variant="destructive">
                            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                                <span>{scheduleError}</span>
                                <Button type="button" variant="outline" size="sm" onClick={fetchSchedule}>
                                    <RotateCcw className="size-3.5" aria-hidden="true" />
                                    Try again
                                </Button>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <ScheduleTab lessons={lessons} />
                    )}
                </TabsContent>

                <TabsContent value="classes">
                    {classesLoading ? (
                        <ScheduleTabSkeleton variant="list" />
                    ) : classesError ? (
                        <Alert variant="destructive">
                            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                                <span>{classesError}</span>
                                <Button type="button" variant="outline" size="sm" onClick={fetchClasses}>
                                    <RotateCcw className="size-3.5" aria-hidden="true" />
                                    Try again
                                </Button>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <ClassesTab classes={classes} />
                    )}
                </TabsContent>

            </Tabs>
        </div>
    );
}

export default function SchedulePage() {
    return (
        <Suspense fallback={
            <div className="mx-auto w-full max-w-6xl p-4">
                <ScheduleTabSkeleton variant="schedule" />
            </div>
        }>
            <ScheduleViews />
        </Suspense>
    );
}
