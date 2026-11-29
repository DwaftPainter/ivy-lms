"use client";

import { useEffect } from "react";
import { BookOpen } from "lucide-react";
import { CourseCard } from "@/features/courses/components/course-card";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { EnrollmentStatus } from "@/features/courses/types/enrollment.enum";
import { useEnrollmentStore } from "@/features/courses/store/enrollment.store";

const courseTabs = [
    { status: EnrollmentStatus.STUDYING, label: "Studying", empty: "No courses in progress." },
    { status: EnrollmentStatus.UPCOMING, label: "Upcoming", empty: "No upcoming courses." },
    { status: EnrollmentStatus.DONE, label: "Completed", empty: "No completed courses yet." }
];

export default function CoursesPage() {
    const { enrolledCourses, isLoading, error, fetchEnrolledCourses } = useEnrollmentStore();

    useEffect(() => {
        void fetchEnrolledCourses();
    }, [fetchEnrolledCourses]);

    const groups = courseTabs.map((tab) => ({
        ...tab,
        courses: enrolledCourses.filter((course) => course.status === tab.status)
    }));

    return (
        <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
            <header className="mb-5 sm:mb-7">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Courses</h1>
                <p className="mt-1.5 text-sm text-text-primary sm:text-base">
                    Track your IELTS course progress and see what&apos;s coming up.
                </p>
            </header>

            <Tabs defaultValue={EnrollmentStatus.STUDYING} className="gap-4">
                <TabsList aria-label="Course status" className="grid w-full grid-cols-3 group-data-[orientation=horizontal]/tabs:h-11 sm:max-w-md">
                    {groups.map(({ status, label, courses }) => (
                        <TabsTrigger key={status} value={status} className="min-w-0 gap-1 px-1 text-xs sm:text-sm">
                            {label}
                            {!isLoading && !error && (
                                <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-foreground">
                                    {courses.length}
                                </span>
                            )}
                        </TabsTrigger>
                    ))}
                </TabsList>

                {groups.map(({ status, empty, courses }) => (
                    <TabsContent key={status} value={status} aria-busy={isLoading}>
                        {isLoading ? (
                            <div role="status" className="grid gap-4 lg:grid-cols-2">
                                <span className="sr-only">Loading courses</span>
                                <Skeleton className="h-48 rounded-xl" />
                                <Skeleton className="h-48 rounded-xl" />
                            </div>
                        ) : error ? (
                            <div className="rounded-xl border bg-card p-5">
                                <p role="alert" className="text-sm font-medium">Couldn&apos;t load your courses.</p>
                                <Button variant="outline" size="sm" className="mt-3" onClick={() => void fetchEnrolledCourses()}>
                                    Try again
                                </Button>
                            </div>
                        ) : courses.length === 0 ? (
                            <div className="flex items-center gap-3 rounded-xl border bg-card p-5">
                                <BookOpen className="size-5 shrink-0 text-brand-accent" aria-hidden="true" />
                                <p className="text-sm font-medium">{empty}</p>
                            </div>
                        ) : (
                            <ul className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                                {courses.map((course) => (
                                    <li key={course.id} className="min-w-0">
                                        <CourseCard course={course} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </TabsContent>
                ))}
            </Tabs>
        </div>
    );
}
