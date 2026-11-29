"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AssignmentRow } from "@/features/assignments/components/assignment-row";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { apiFetch } from "@/shared/api/api-fetch";
import { getSkillLabel } from "@/shared/lib/ielts-badges";
import { classifyAssignment, type AssignmentSummary, type AssignmentsData } from "@/features/assignments/lib/student-assignments";
import type { EnrolledCourse } from "@/features/courses/store/enrollment.store";
import type { ScheduleLesson } from "@/features/schedule/store/schedule.store";

type CourseDetailsState =
    | { status: "loading" | "unavailable" | "error" }
    | { status: "ready"; course: EnrolledCourse; lessons: ScheduleLesson[]; assignments: AssignmentSummary[] };

const dateFormatter = new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
});

function CourseDetails({ courseId }: { courseId: string }) {
    const [state, setState] = useState<CourseDetailsState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    const [now] = useState(() => Date.now());

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function load() {
            try {
                const { data } = await apiFetch<{ data: EnrolledCourse[] }>("/api/student/enrollments", { signal });
                const course = data.find((item) => item.courseId === courseId);
                if (!course) {
                    if (!signal.aborted) setState({ status: "unavailable" });
                    return;
                }

                const query = new URLSearchParams({ courseId });
                const [schedule, coursework] = await Promise.all([
                    apiFetch<{ data: ScheduleLesson[] }>("/api/student/schedule", { signal }),
                    apiFetch<{ data: AssignmentsData }>(`/api/student/assignments?${query}`, { signal })
                ]);

                if (!signal.aborted) {
                    setState({
                        status: "ready",
                        course,
                        lessons: schedule.data.filter((lesson) => lesson.courseId === courseId),
                        assignments: coursework.data.assignments.filter((assignment) => assignment.course?.id === courseId)
                    });
                }
            } catch {
                if (!signal.aborted) setState({ status: "error" });
            }
        }

        void load();
        return () => controller.abort();
    }, [attempt, courseId]);

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
            <nav aria-label="Course navigation">
                <Button asChild variant="ghost" size="sm" className="-ml-2">
                    <Link href="/courses"><ArrowLeft aria-hidden="true" /> All courses</Link>
                </Button>
            </nav>

            {state.status === "loading" && (
                <div role="status" className="space-y-4">
                    <span className="sr-only">Loading course details</span>
                    <Skeleton className="h-9 w-3/4 max-w-sm motion-reduce:animate-none" />
                    <Skeleton className="h-32 w-full rounded-xl motion-reduce:animate-none" />
                    <Skeleton className="h-48 w-full rounded-xl motion-reduce:animate-none" />
                </div>
            )}

            {state.status === "unavailable" && (
                <Card className="gap-2 p-5">
                    <h1 className="text-xl font-semibold">Course unavailable</h1>
                    <p className="text-sm text-muted-foreground">Open a course from your enrolled courses.</p>
                </Card>
            )}

            {state.status === "error" && (
                <Alert variant="destructive">
                    <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                        <span>Couldn&apos;t load this course.</span>
                        <Button type="button" variant="outline" size="sm" onClick={() => {
                            setState({ status: "loading" });
                            setAttempt((value) => value + 1);
                        }}>Try again</Button>
                    </AlertDescription>
                </Alert>
            )}

            {state.status === "ready" && <CourseContent {...state} now={now} />}
        </div>
    );
}

function CourseContent({
    course,
    lessons,
    assignments,
    now
}: Extract<CourseDetailsState, { status: "ready" }> & { now: number }) {
    const instructor = [course.teacher?.firstName, course.teacher?.lastName].filter(Boolean).join(" ");
    const progress = course.progress;
    const percentage = Math.min(100, Math.max(0, progress.completionPercentage));
    const assignmentQuery = new URLSearchParams({ courseId: course.courseId });

    return (
        <>
            <header className="space-y-2">
                <h1 className="wrap-anywhere text-2xl font-semibold tracking-tight sm:text-3xl">{course.title}</h1>
                <div className="flex flex-wrap items-center gap-2 text-sm text-text-primary">
                    <Badge variant="secondary">{getSkillLabel(course.skill)}</Badge>
                    {instructor && <span className="wrap-anywhere">{instructor}</span>}
                </div>
                {course.description && <p className="max-w-prose whitespace-pre-line wrap-anywhere text-sm text-text-primary">{course.description}</p>}
            </header>

            <section aria-labelledby="course-progress">
                <Card className="gap-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 id="course-progress" className="font-semibold">Course progress</h2>
                        <span className="text-sm font-medium tabular-nums">{percentage}%</span>
                    </div>
                    <div role="progressbar" aria-labelledby="course-progress" aria-valuenow={percentage} className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                    </div>
                    <p className="text-sm text-text-primary">
                        {progress.completedSessions}/{progress.totalSessions} sessions · {progress.completedAssignments}/{progress.totalAssignments} assignments
                    </p>
                </Card>
            </section>

            <section aria-labelledby="course-lessons" className="space-y-3">
                <h2 id="course-lessons" className="text-lg font-semibold">Class sessions</h2>
                <Card className="gap-0 py-0">
                    {lessons.length === 0 ? (
                        <p className="p-4 text-sm text-muted-foreground">No class sessions are available for this course yet.</p>
                    ) : (
                        <ul className="divide-y">
                            {lessons.map((lesson) => (
                                <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                                    <div className="min-w-0">
                                        <h3 className="wrap-anywhere text-sm font-medium">{lesson.title}</h3>
                                        <p className="mt-1 text-sm text-text-primary">
                                            <time dateTime={lesson.date}>{dateFormatter.format(new Date(lesson.date))}</time>
                                            {" · "}{lesson.startTime}–{lesson.endTime}
                                        </p>
                                    </div>
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/lessons/${encodeURIComponent(lesson.id)}`} aria-label={`Open lesson: ${lesson.title}`}>
                                            Open lesson <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </section>

            <section aria-labelledby="course-assignments" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 id="course-assignments" className="text-lg font-semibold">Assignments</h2>
                    {assignments.length > 0 && (
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/assignments?${assignmentQuery}`}>View course assignments <ArrowRight aria-hidden="true" /></Link>
                        </Button>
                    )}
                </div>
                <Card className="gap-0 py-0">
                    {assignments.length === 0 ? (
                        <p className="p-4 text-sm text-muted-foreground">No assignments are available for this course yet.</p>
                    ) : (
                        <ul className="divide-y">
                            {assignments.slice(0, 5).map((assignment) => (
                                <AssignmentRow key={assignment.id} item={classifyAssignment(assignment, now)} />
                            ))}
                        </ul>
                    )}
                </Card>
            </section>
        </>
    );
}

export default function StudentCoursePage() {
    const { id } = useParams<{ id: string }>();
    return <CourseDetails key={id} courseId={id} />;
}
