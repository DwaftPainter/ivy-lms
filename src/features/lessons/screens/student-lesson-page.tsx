"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLessonDetailStore } from "@/features/lessons/store/lesson-detail.store";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    Clock,
    CheckCircle2,
    AlertCircle,
    PlayCircle,
    ExternalLink,
    BookOpen,
    File,
    FileText,
    Headphones,
    Image as ImageIcon,
    RotateCcw
} from "lucide-react";
import { SubmissionStatus } from "@/generated/prisma/enums";
import {
    getSkillLabel,
    getStudentSubmissionStatusBadge,
    type BadgeVariant
} from "@/shared/lib/ielts-badges";

const statusConfig: Record<string, { label: string; variant: BadgeVariant; icon: React.ReactNode }> = {
    UPCOMING: {
        label: "Upcoming",
        variant: "outline",
        icon: <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
    },
    ONGOING: {
        label: "Ongoing",
        variant: "secondary",
        icon: <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
    },
    COMPLETED: {
        label: "Completed",
        variant: "secondary",
        icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
    }
};

const formatDueDate = (dateString: string | null) => {
    if (!dateString) return "No due date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
};

const getMaterialIcon = (fileType: string) => {
    const normalized = fileType.toLowerCase();
    if (normalized.startsWith("audio/")) {
        return <Headphones className="size-5 text-muted-foreground" aria-hidden="true" />;
    }
    if (normalized.startsWith("image/")) {
        return <ImageIcon className="size-5 text-muted-foreground" aria-hidden="true" />;
    }
    if (normalized.includes("pdf") || normalized.includes("text") || normalized.includes("document")) {
        return <FileText className="size-5 text-muted-foreground" aria-hidden="true" />;
    }
    return <File className="size-5 text-muted-foreground" aria-hidden="true" />;
};

export default function LessonDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { id } = params;

    const { lesson, isLoading, error, fetchLesson } = useLessonDetailStore();

    useEffect(() => {
        if (id) {
            fetchLesson(id as string);
        }
    }, [id, fetchLesson]);

    const handleBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
        } else {
            router.push("/schedule?tab=classes");
        }
    };

    const handleViewAssignment = (assignmentId: string) => {
        router.push(`/assignments/${assignmentId}`);
    };

    const handleJoinMeeting = () => {
        if (lesson?.meetingUrl) {
            window.open(lesson.meetingUrl, "_blank", "noopener,noreferrer");
        }
    };

    if (isLoading) {
        return (
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8" aria-busy="true">
                <p role="status" className="sr-only">
                    Loading lesson details
                </p>
                <Skeleton className="h-9 w-28 motion-reduce:animate-none" />
                <Card>
                    <CardHeader className="flex flex-col gap-3">
                        <div className="flex gap-2">
                            <Skeleton className="h-5 w-20 motion-reduce:animate-none" />
                            <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
                        </div>
                        <Skeleton className="h-8 w-3/4 motion-reduce:animate-none" />
                        <Skeleton className="h-4 w-1/2 motion-reduce:animate-none" />
                    </CardHeader>
                    <CardContent className="flex flex-col gap-6">
                        <Skeleton className="h-24 motion-reduce:animate-none" />
                        <Skeleton className="h-32 motion-reduce:animate-none" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
                <Button variant="ghost" onClick={handleBack} className="self-start -ml-2">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                </Button>
                <Alert variant="destructive">
                    <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                        <span>{error}</span>
                        {id && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => fetchLesson(id as string)}
                            >
                                <RotateCcw className="size-3.5" aria-hidden="true" />
                                Try again
                            </Button>
                        )}
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (!lesson) {
        return (
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
                <Button variant="ghost" onClick={handleBack} className="self-start -ml-2">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                </Button>
                <Alert>
                    <AlertDescription>Lesson not found.</AlertDescription>
                </Alert>
            </div>
        );
    }

    const statusInfo = statusConfig[lesson.status] || statusConfig.UPCOMING;
    const nextPendingAssignment = lesson.assignments.find(
        (assignment) =>
            assignment.status === "NOT_STARTED" || assignment.status === SubmissionStatus.PENDING
    );

    return (
        <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
            {/* Back Button */}
            <Button variant="ghost" onClick={handleBack} className="self-start -ml-2">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
            </Button>

            {/* Header Section */}
            <Card className="border min-w-0">
                <CardHeader className="pb-4 min-w-0">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <Badge variant="secondary" className="font-medium">
                                    {getSkillLabel(lesson.skill)}
                                </Badge>
                                <Badge
                                    variant={statusInfo.variant}
                                    className="font-medium flex items-center gap-1"
                                >
                                    {statusInfo.icon}
                                    {statusInfo.label}
                                </Badge>
                            </div>
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl [overflow-wrap:anywhere]">
                                {lesson.title}
                            </h1>
                            {lesson.course && (
                                <p className="text-muted-foreground mt-1 [overflow-wrap:anywhere]">
                                    <Link
                                        href={`/courses/${lesson.course.id}`}
                                        className="hover:text-foreground hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm"
                                    >
                                        {lesson.course.title}
                                    </Link>
                                </p>
                            )}
                            {lesson.description && (
                                <p className="mt-3 text-sm leading-relaxed text-text-primary [overflow-wrap:anywhere]">
                                    {lesson.description}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2 sm:items-end shrink-0">
                            {lesson.meetingUrl && (
                                <Button
                                    onClick={handleJoinMeeting}
                                    variant={lesson.status === "ONGOING" ? "default" : "outline"}
                                    className="w-full sm:w-auto"
                                >
                                    <ExternalLink className="size-4" aria-hidden="true" />
                                    Join Session
                                </Button>
                            )}
                            {!lesson.meetingUrl && nextPendingAssignment && (
                                <Button asChild className="w-full sm:w-auto">
                                    <Link href={`/assignments/${nextPendingAssignment.id}`}>
                                        {nextPendingAssignment.status === SubmissionStatus.PENDING
                                            ? "Continue assignment"
                                            : "Start assignment"}
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-0 min-w-0">
                    {/* Session Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3 min-w-0 sm:col-span-2 lg:col-span-1">
                            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center border shrink-0">
                                <Calendar className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">Date</p>
                                <p className="font-medium break-words">{lesson.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center border shrink-0">
                                <Clock className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">Time</p>
                                <p className="font-medium tabular-nums break-words">
                                    {lesson.time}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center border shrink-0">
                                <BookOpen className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">Duration</p>
                                <p className="font-medium tabular-nums">{lesson.duration} minutes</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Materials Section */}
            <Card className="border min-w-0">
                <CardHeader>
                    <h2 className="text-lg font-semibold">Session Materials</h2>
                </CardHeader>
                <CardContent className="pt-0">
                    {lesson.materials.length === 0 ? (
                        <div className="text-center py-8 bg-muted/30 rounded-lg">
                            <File className="size-10 text-muted-foreground mx-auto mb-3" aria-hidden="true" />
                            <p className="text-sm text-muted-foreground">
                                No materials attached to this lesson yet.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {lesson.materials.map((material) => {
                                const isAudio = material.fileType.toLowerCase().startsWith("audio/");
                                return (
                                    <div
                                        key={material.id}
                                        className="flex flex-col gap-3 p-4 rounded-lg border min-w-0"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                                    {getMaterialIcon(material.fileType)}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-medium [overflow-wrap:anywhere]">
                                                        {material.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {material.fileType}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="shrink-0 self-start sm:self-auto"
                                            >
                                                <a
                                                    href={material.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download={material.name}
                                                >
                                                    <ExternalLink className="size-4" aria-hidden="true" />
                                                    Open material
                                                </a>
                                            </Button>
                                        </div>
                                        {isAudio && (
                                            <audio
                                                controls
                                                preload="metadata"
                                                src={material.fileUrl}
                                                aria-label={`Audio player for ${material.name}`}
                                                className="w-full"
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Assignments Section */}
            <Card className="border min-w-0">
                <CardHeader>
                    <h2 className="text-lg font-semibold">Linked Assignments</h2>
                </CardHeader>
                <CardContent className="pt-0">
                    {lesson.assignments.length === 0 ? (
                        <div className="text-center py-8 bg-muted/30 rounded-lg">
                            <BookOpen className="size-10 text-muted-foreground mx-auto mb-3" aria-hidden="true" />
                            <p className="text-sm text-muted-foreground">
                                No assignments linked to this lesson.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {lesson.assignments.map((assignment) => {
                                const isNotStarted = assignment.status === "NOT_STARTED";
                                const isPending = assignment.status === SubmissionStatus.PENDING;
                                const isCompleted = !isNotStarted && !isPending;
                                const status = isPending
                                    ? { label: "In Progress", variant: "secondary" as const }
                                    : getStudentSubmissionStatusBadge(assignment.status as SubmissionStatus);
                                const actionLabel = isCompleted
                                    ? assignment.status === SubmissionStatus.SUBMITTED
                                        ? "View submission"
                                        : "View results"
                                    : isPending
                                      ? "Continue"
                                      : "Start";

                                return (
                                    <div
                                        key={assignment.id}
                                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg border min-w-0"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium [overflow-wrap:anywhere]">
                                                {assignment.title}
                                            </h3>
                                            {assignment.description && (
                                                <p className="text-sm text-muted-foreground line-clamp-2 mt-1 [overflow-wrap:anywhere]">
                                                    {assignment.description}
                                                </p>
                                            )}
                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                <Badge variant="secondary" className="text-xs">
                                                    {getSkillLabel(assignment.skill)}
                                                </Badge>
                                                <Badge variant={status.variant}>{status.label}</Badge>
                                                {assignment.dueDate && (
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1 tabular-nums">
                                                        <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                        Due {formatDueDate(assignment.dueDate)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center shrink-0">
                                            <Button
                                                variant={isCompleted ? "outline" : "default"}
                                                size="sm"
                                                onClick={() => handleViewAssignment(assignment.id)}
                                                aria-label={`${actionLabel}: ${assignment.title}`}
                                                className="w-full md:w-auto"
                                            >
                                                {actionLabel}
                                                <ArrowRight className="size-4" aria-hidden="true" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Teacher Information */}
            <Card className="border min-w-0">
                <CardHeader>
                    <h2 className="text-lg font-semibold">Instructor</h2>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="flex items-center gap-4 min-w-0">
                        <Avatar className="size-14 shrink-0">
                            <AvatarImage
                                src={lesson.teacher.avatarUrl || undefined}
                                alt={`${lesson.teacher.firstName} ${lesson.teacher.lastName}`}
                            />
                            <AvatarFallback className="text-lg bg-primary/10 text-brand-accent">
                                {lesson.teacher.firstName[0]}
                                {lesson.teacher.lastName[0]}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="font-semibold text-lg [overflow-wrap:anywhere]">
                                {lesson.teacher.firstName} {lesson.teacher.lastName}
                            </p>
                            <p className="text-muted-foreground text-sm">Course Instructor</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
