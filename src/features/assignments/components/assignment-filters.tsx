"use client";

import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/shared/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { IeltsSkill } from "@/generated/prisma/enums";
import { IELTS_SKILL_LABELS } from "@/shared/lib/ielts-badges";
import type { StatusFilterValue } from "@/features/assignments/lib/student-assignments";
import { cn } from "@/shared/lib/utils";
import { RotateCcw, Search, X } from "lucide-react";

interface AssignmentFiltersBarProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: StatusFilterValue;
    onStatusChange: (value: StatusFilterValue) => void;
    skillFilter: string;
    onSkillChange: (value: string) => void;
    courseFilter: string;
    courseOptions: [string, string][];
    onCourseChange: (value: string) => void;
    hasActiveFilters: boolean;
    onReset: () => void;
    totalCount: number;
    todoCount: number;
    completedCount: number;
    filteredCount: number;
}

type QuickTabValue = "all" | "todo" | "completed";

function getQuickTab(statusFilter: StatusFilterValue): QuickTabValue {
    if (
        statusFilter === "todo" ||
        statusFilter === "overdue" ||
        statusFilter === "in_progress" ||
        statusFilter === "not_started"
    ) {
        return "todo";
    }
    if (
        statusFilter === "completed" ||
        statusFilter === "submitted" ||
        statusFilter === "graded" ||
        statusFilter === "returned"
    ) {
        return "completed";
    }
    return "all";
}

export function AssignmentFiltersBar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    skillFilter,
    onSkillChange,
    courseFilter,
    courseOptions,
    onCourseChange,
    hasActiveFilters,
    onReset,
    totalCount,
    todoCount,
    completedCount,
    filteredCount
}: AssignmentFiltersBarProps) {
    const activeTab = getQuickTab(statusFilter);

    return (
        <section aria-label="Filter assignments" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Tabs
                    value={activeTab}
                    onValueChange={(value) => onStatusChange(value as QuickTabValue)}
                >
                    <TabsList className="grid w-full max-w-md grid-cols-3">
                        <TabsTrigger value="all">All ({totalCount})</TabsTrigger>
                        <TabsTrigger value="todo">To do ({todoCount})</TabsTrigger>
                        <TabsTrigger value="completed">Completed ({completedCount})</TabsTrigger>
                    </TabsList>
                </Tabs>
                {hasActiveFilters && (
                    <p className="text-xs text-muted-foreground tabular-nums">
                        Showing {filteredCount} of {totalCount}{" "}
                        {totalCount === 1 ? "assignment" : "assignments"}
                    </p>
                )}
            </div>

            <Card className="bg-muted/25 p-3.5 shadow-xs sm:p-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                    <div className="relative flex-1 min-w-0">
                        <Search
                            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <Input
                            type="search"
                            placeholder="Search by assignment or course..."
                            aria-label="Search assignments"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className={cn("bg-background pl-9", searchQuery && "pr-9")}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => onSearchChange("")}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                            >
                                <X className="size-3.5" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        <Select
                            value={courseFilter || "all"}
                            onValueChange={(value) => onCourseChange(value === "all" ? "" : value)}
                        >
                            <SelectTrigger aria-label="Filter by course" className="col-span-2 w-full min-w-0 bg-background sm:w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All courses</SelectItem>
                                {courseFilter && !courseOptions.some(([id]) => id === courseFilter) && (
                                    <SelectItem value={courseFilter}>Selected course</SelectItem>
                                )}
                                {courseOptions.map(([id, title]) => (
                                    <SelectItem key={id} value={id}>{title}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select
                            value={statusFilter}
                            onValueChange={(value) => onStatusChange(value as StatusFilterValue)}
                        >
                            <SelectTrigger aria-label="Filter by status" className="w-full bg-background sm:w-44">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All statuses</SelectItem>
                                <SelectItem value="todo">To do</SelectItem>
                                <SelectItem value="overdue">Overdue</SelectItem>
                                <SelectItem value="in_progress">In progress</SelectItem>
                                <SelectItem value="not_started">Not started</SelectItem>
                                <SelectItem value="completed">Completed (all)</SelectItem>
                                <SelectItem value="submitted">Submitted</SelectItem>
                                <SelectItem value="graded">Graded</SelectItem>
                                <SelectItem value="returned">Returned</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={skillFilter} onValueChange={onSkillChange}>
                            <SelectTrigger aria-label="Filter by skill" className="w-full bg-background sm:w-40">
                                <SelectValue placeholder="All skills" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All skills</SelectItem>
                                {(Object.keys(IeltsSkill) as IeltsSkill[]).map((skill) => (
                                    <SelectItem key={skill} value={skill}>
                                        {IELTS_SKILL_LABELS[skill]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={onReset}
                                className="col-span-2 justify-center sm:col-span-1"
                            >
                                <RotateCcw className="size-3.5" aria-hidden="true" />
                                Reset filters
                            </Button>
                        )}
                    </div>
                </div>
            </Card>
        </section>
    );
}
