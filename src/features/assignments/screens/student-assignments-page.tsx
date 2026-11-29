"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthGuard from "@/features/auth/components/auth-guard";
import { AppShell } from "@/features/portal/components/app-shell";
import { sidebarNavConfig } from "@/features/portal/config/student/side-bar-config";
import { AssignmentFiltersBar } from "@/features/assignments/components/assignment-filters";
import {
    AssignmentsEmptyState,
    AssignmentsErrorState,
    AssignmentsLoadingSkeleton,
    AssignmentsNoMatchState,
    CompletedAssignmentsSection,
    TodoAssignmentsSection
} from "@/features/assignments/components/assignment-sections";
import { apiFetch, getErrorMessage } from "@/shared/api/api-fetch";
import {
    classifyAssignment,
    filterAssignments,
    formatAssignmentsSummaryLine,
    getCompletedAssignments,
    getOverviewCounts,
    groupTodoAssignments,
    type AssignmentsData,
    type StatusFilterValue
} from "@/features/assignments/lib/student-assignments";

export default function StudentAssignmentsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const courseFilter = searchParams.get("courseId") || "";
    const [nowMs] = useState(() => Date.now());
    const [data, setData] = useState<AssignmentsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
    const [skillFilter, setSkillFilter] = useState<string>("all");

    const fetchAssignments = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await apiFetch<{
                success: boolean;
                data: AssignmentsData;
            }>("/api/student/assignments");
            setData(response.data);
        } catch (err) {
            setError(getErrorMessage(err) || "Could not load your assignments.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAssignments();
    }, [fetchAssignments]);

    const changeCourse = (courseId: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (courseId) params.set("courseId", courseId);
        else params.delete("courseId");
        const query = params.toString();
        router.replace(query ? `/assignments?${query}` : "/assignments", { scroll: false });
    };

    const resetFilters = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setSkillFilter("all");
        if (courseFilter) changeCourse("");
    };

    const hasActiveFilters =
        searchQuery.trim().length > 0 || statusFilter !== "all" || skillFilter !== "all" || Boolean(courseFilter);

    const classified = useMemo(
        () => (data?.assignments ?? []).map((assignment) => classifyAssignment(assignment, nowMs)),
        [data?.assignments, nowMs]
    );

    const overviewCounts = useMemo(() => getOverviewCounts(classified), [classified]);

    const courseOptions = useMemo(() => {
        const courses = new Map<string, string>();
        for (const { assignment } of classified) {
            if (assignment.course) courses.set(assignment.course.id, assignment.course.title);
        }
        return [...courses].sort((a, b) => a[1].localeCompare(b[1]));
    }, [classified]);

    const filteredItems = useMemo(
        () => filterAssignments(
            courseFilter ? classified.filter(({ assignment }) => assignment.course?.id === courseFilter) : classified,
            { searchQuery, statusFilter, skillFilter }
        ),
        [classified, courseFilter, searchQuery, skillFilter, statusFilter]
    );

    const todoGroups = useMemo(() => groupTodoAssignments(filteredItems), [filteredItems]);

    const todoFilteredCount = useMemo(
        () => todoGroups.reduce((total, group) => total + group.items.length, 0),
        [todoGroups]
    );

    const completedItems = useMemo(() => getCompletedAssignments(filteredItems), [filteredItems]);

    const isCompletedOnlyFilter =
        statusFilter === "completed" ||
        statusFilter === "submitted" ||
        statusFilter === "graded" ||
        statusFilter === "returned";

    return (
        <AuthGuard>
            <AppShell navMain={sidebarNavConfig} homeUrl="/dashboard">
                <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
                    {isLoading ? (
                        <AssignmentsLoadingSkeleton />
                    ) : error ? (
                        <AssignmentsErrorState error={error} onRetry={fetchAssignments} />
                    ) : (
                        <div className="flex flex-col gap-6">
                            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="min-w-0">
                                    <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                                        Assignments
                                    </h1>
                                    <p className="mt-1.5 text-sm text-text-primary [overflow-wrap:anywhere] sm:text-base">
                                        {classified.length === 0
                                            ? "Assignments from your courses will appear here."
                                            : formatAssignmentsSummaryLine(overviewCounts)}
                                    </p>
                                </div>
                                <Link
                                    href="/dashboard"
                                    className="inline-flex min-h-8 shrink-0 items-center self-start rounded-sm text-sm font-medium text-brand-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto"
                                >
                                    Back to study plan
                                </Link>
                            </header>

                            {classified.length === 0 && !courseFilter ? (
                                <AssignmentsEmptyState />
                            ) : (
                                <>
                                    <AssignmentFiltersBar
                                        searchQuery={searchQuery}
                                        onSearchChange={setSearchQuery}
                                        statusFilter={statusFilter}
                                        onStatusChange={setStatusFilter}
                                        skillFilter={skillFilter}
                                        onSkillChange={setSkillFilter}
                                        courseFilter={courseFilter}
                                        courseOptions={courseOptions}
                                        onCourseChange={changeCourse}
                                        hasActiveFilters={hasActiveFilters}
                                        onReset={resetFilters}
                                        totalCount={classified.length}
                                        todoCount={overviewCounts.todoCount}
                                        completedCount={overviewCounts.completedCount}
                                        filteredCount={filteredItems.length}
                                    />

                                    {filteredItems.length === 0 ? (
                                        <AssignmentsNoMatchState onReset={resetFilters} />
                                    ) : (
                                        <div className="flex flex-col gap-6">
                                            {!isCompletedOnlyFilter && (
                                                <TodoAssignmentsSection
                                                    todoGroups={todoGroups}
                                                    totalCount={todoFilteredCount}
                                                />
                                            )}

                                            <CompletedAssignmentsSection items={completedItems} />
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </AppShell>
        </AuthGuard>
    );
}
