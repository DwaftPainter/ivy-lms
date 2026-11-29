"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";
import { QuestionSidebar } from "@/features/assignments/components/exam/question-sidebar";
import { BottomNavigation } from "@/features/assignments/components/exam/bottom-navigation";
import { WritingQuestion } from "@/features/assignments/components/exam/writing-question";
import { ReadingQuestion } from "@/features/assignments/components/exam/reading-question";
import { ListeningQuestion } from "@/features/assignments/components/exam/listening-question";
import { SpeakingQuestion } from "@/features/assignments/components/exam/speaking-question";
import { SectionContent } from "@/features/assignments/components/exam/section-content";
import { Timer } from "@/features/assignments/components/exam/timer";
import { WritingTimer } from "@/features/assignments/components/exam/writing-timer";
import { Skeleton } from "@/shared/ui/skeleton";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger
} from "@/shared/ui/sheet";
import { IeltsSkill, SubmissionStatus } from "@/generated/prisma/enums";
import { getSkillLabel, getStudentSubmissionStatusBadge } from "@/shared/lib/ielts-badges";
import { CheckCircle2, Info, ListOrdered, RotateCcw } from "lucide-react";

export default function AssignmentPage() {
    const params = useParams();
    const { id } = params;
    const [questionSheetOpen, setQuestionSheetOpen] = useState(false);
    const questionRegionRef = useRef<HTMLDivElement | null>(null);
    const prevNavRef = useRef<{ part: number; question: number } | null>(null);

    const {
        currentAssignment,
        parts,
        currentPartIndex,
        currentQuestionIndex,
        answers,
        isLoading,
        error,
        fetchAssignment,
        setAnswer,
        resetElapsedTime
    } = useAssignmentSessionStore();

    useEffect(() => {
        if (id) {
            fetchAssignment(id as string);
        }
    }, [id, fetchAssignment]);

    const handleBeforeUnload = useCallback(
        (e: BeforeUnloadEvent) => {
            const hasAnswers = Object.values(answers).some((a) => a && a.trim().length > 0);
            if (hasAnswers) {
                e.preventDefault();
                e.returnValue = "You have unsaved answers. Are you sure you want to leave?";
                return e.returnValue;
            }
        },
        [answers]
    );

    useEffect(() => {
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [handleBeforeUnload]);

    // Reset elapsed time when leaving assignment page
    useEffect(() => {
        return () => {
            resetElapsedTime();
        };
    }, [resetElapsedTime]);

    // Move focus to the active question region only when navigating between questions/parts
    useEffect(() => {
        const prev = prevNavRef.current;
        if (
            prev !== null &&
            (prev.part !== currentPartIndex || prev.question !== currentQuestionIndex)
        ) {
            questionRegionRef.current?.focus();
        }
        prevNavRef.current = { part: currentPartIndex, question: currentQuestionIndex };
    }, [currentPartIndex, currentQuestionIndex]);

    const currentPart = parts[currentPartIndex];
    const currentQuestion = currentPart?.questions[currentQuestionIndex];
    const isSubmitted = !!currentAssignment?.submission?.submittedAt;
    const totalQuestionsCount = parts.reduce((acc, part) => acc + part.questions.length, 0);
    const currentQuestionNumber =
        parts.slice(0, currentPartIndex).reduce((acc, part) => acc + part.questions.length, 0) +
        currentQuestionIndex +
        1;

    const renderQuestion = () => {
        if (!currentQuestion) return null;

        const skill = currentAssignment?.skill;
        const questionNumber = currentQuestionNumber;

        switch (skill) {
            case IeltsSkill.WRITING:
                return (
                    <WritingQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        answer={answers[currentQuestion.id] || ""}
                        onAnswerChange={(value) => setAnswer(currentQuestion.id, value)}
                        teacherFeedback={currentAssignment?.submission?.feedback || undefined}
                        assignmentId={id as string}
                        isSubmitted={isSubmitted}
                    />
                );

            case IeltsSkill.READING:
                return (
                    <ReadingQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        answer={answers[currentQuestion.id] || ""}
                        onAnswerChange={(value) => setAnswer(currentQuestion.id, value)}
                        questionNumber={questionNumber}
                        isSubmitted={isSubmitted}
                    />
                );

            case IeltsSkill.LISTENING:
                return (
                    <ListeningQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        answer={answers[currentQuestion.id] || ""}
                        onAnswerChange={(value) => setAnswer(currentQuestion.id, value)}
                        questionNumber={questionNumber}
                        isSubmitted={isSubmitted}
                    />
                );

            case IeltsSkill.SPEAKING:
                // For speaking, show all questions in the current part
                return (
                    <div className="flex flex-col gap-6">
                        {currentPart.questions.map((q, idx) => {
                            const qNumber =
                                parts
                                    .slice(0, currentPartIndex)
                                    .reduce((acc, part) => acc + part.questions.length, 0) +
                                idx +
                                1;
                            return (
                                <SpeakingQuestion
                                    key={q.id}
                                    question={q}
                                    answer={answers[q.id] || ""}
                                    onAnswerChange={(value) => setAnswer(q.id, value)}
                                    questionNumber={qNumber}
                                    partTimeLimit={currentPart?.timeLimit}
                                    assignmentId={id as string}
                                    isSubmitted={isSubmitted}
                                />
                            );
                        })}
                    </div>
                );

            default:
                return (
                    <WritingQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        answer={answers[currentQuestion.id] || ""}
                        onAnswerChange={(value) => setAnswer(currentQuestion.id, value)}
                        isSubmitted={isSubmitted}
                    />
                );
        }
    };

    if (isLoading) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 pb-32" aria-busy="true">
                <p role="status" className="sr-only">
                    Loading assignment
                </p>
                <div className="max-w-7xl mx-auto flex flex-col gap-6">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-7 w-56 motion-reduce:animate-none" />
                            <Skeleton className="h-4 w-72 max-w-full motion-reduce:animate-none" />
                        </div>
                        <Skeleton className="h-9 w-24 motion-reduce:animate-none" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
                        <Skeleton className="hidden h-[calc(100vh-220px)] lg:block motion-reduce:animate-none" />
                        <div className="flex flex-col gap-4">
                            <Skeleton className="h-40 motion-reduce:animate-none" />
                            <Skeleton className="h-64 motion-reduce:animate-none" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <Alert variant="destructive">
                        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                            <span>{error}</span>
                            {id && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => fetchAssignment(id as string)}
                                >
                                    <RotateCcw className="size-3.5" aria-hidden="true" />
                                    Try again
                                </Button>
                            )}
                        </AlertDescription>
                    </Alert>
                </div>
            </div>
        );
    }

    const submission = currentAssignment?.submission;
    const submissionBadge = submission
        ? getStudentSubmissionStatusBadge(submission.status)
        : null;
    const showNonWritingResultSummary =
        isSubmitted &&
        submission &&
        currentAssignment?.skill !== IeltsSkill.WRITING &&
        (submission.status === SubmissionStatus.GRADED ||
            submission.status === SubmissionStatus.RETURNED ||
            submission.bandScore !== null ||
            submission.score !== null ||
            Boolean(submission.feedback));

    return (
        <div className="p-4 sm:p-6 lg:p-8 pb-32 min-w-0">
            <div className="max-w-7xl mx-auto flex flex-col gap-5 min-w-0">
                {/* Instructions & Result Context */}
                {currentAssignment?.instructions && (
                    <div className="flex items-start gap-2.5 rounded-lg border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                        <Info className="mt-0.5 size-4 shrink-0 text-brand-accent" aria-hidden="true" />
                        <p className="min-w-0 leading-relaxed [overflow-wrap:anywhere]">
                            {currentAssignment.instructions}
                        </p>
                    </div>
                )}

                {showNonWritingResultSummary && submission && submissionBadge && (
                    <Card className="border-primary/20 bg-primary/5">
                        <CardContent className="flex flex-col gap-2 py-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="size-4 text-brand-accent" aria-hidden="true" />
                                    <span className="text-sm font-semibold text-foreground">
                                        Submission Results
                                    </span>
                                    {currentAssignment?.skill && (
                                        <Badge variant="secondary">
                                            {getSkillLabel(currentAssignment.skill)}
                                        </Badge>
                                    )}
                                    <Badge variant={submissionBadge.variant}>
                                        {submissionBadge.label}
                                    </Badge>
                                </div>
                                {(submission.bandScore !== null && submission.bandScore !== undefined) ||
                                (submission.score !== null && submission.score !== undefined) ? (
                                    <span className="text-sm font-semibold text-foreground tabular-nums">
                                        {submission.bandScore !== null && submission.bandScore !== undefined
                                            ? `Band ${submission.bandScore} / 9`
                                            : `Score ${submission.score} / ${currentAssignment?.maxScore ?? 40}`}
                                    </span>
                                ) : null}
                            </div>
                            {submission.feedback && (
                                <p className="text-sm text-foreground leading-relaxed [overflow-wrap:anywhere]">
                                    {submission.feedback}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Part Title Bar */}
                {currentPart && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl sm:text-2xl font-bold text-foreground [overflow-wrap:anywhere]">
                                    {currentPart.title}
                                </h2>
                                {totalQuestionsCount > 0 && currentAssignment?.skill !== IeltsSkill.SPEAKING && (
                                    <Badge variant="outline" className="tabular-nums">
                                        Question {currentQuestionNumber} of {totalQuestionsCount}
                                    </Badge>
                                )}
                            </div>
                            {currentPart.description && (
                                <p className="text-sm sm:text-base text-muted-foreground mt-1 [overflow-wrap:anywhere]">
                                    {currentPart.description}
                                </p>
                            )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {parts.length > 0 && (
                                <Sheet open={questionSheetOpen} onOpenChange={setQuestionSheetOpen}>
                                    <SheetTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="lg:hidden gap-1.5"
                                        >
                                            <ListOrdered className="size-4" aria-hidden="true" />
                                            Questions
                                        </Button>
                                    </SheetTrigger>
                                    <SheetContent side="left" className="w-[300px] sm:w-[340px] p-0">
                                        <SheetHeader className="sr-only">
                                            <SheetTitle>Question List</SheetTitle>
                                        </SheetHeader>
                                        <QuestionSidebar
                                            onSelectQuestion={() => setQuestionSheetOpen(false)}
                                        />
                                    </SheetContent>
                                </Sheet>
                            )}
                            {currentAssignment?.skill === IeltsSkill.SPEAKING && <Timer />}
                            {currentAssignment?.skill === IeltsSkill.WRITING && (
                                <WritingTimer isSubmitted={isSubmitted} />
                            )}
                        </div>
                    </div>
                )}

                {/* Main Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] xl:grid-cols-[380px_1fr] gap-6 mb-24 min-w-0">
                    {/* Left Sidebar - Question List */}
                    <div className="hidden lg:block min-w-0">
                        <QuestionSidebar />
                    </div>

                    {/* Right Content - Section Content + Question */}
                    <div
                        ref={questionRegionRef}
                        tabIndex={-1}
                        aria-label={
                            currentPart
                                ? `${currentPart.title}, Question ${currentQuestionNumber}`
                                : "Current question"
                        }
                        className="min-w-0 min-h-[calc(100vh-300px)] outline-none flex flex-col gap-6"
                    >
                        <p className="sr-only" aria-live="polite">
                            {currentPart
                                ? `${currentPart.title}, Question ${currentQuestionNumber} of ${totalQuestionsCount}`
                                : ""}
                        </p>
                        {/* Section-level content (audio, passage, image) */}
                        {currentPart && (
                            <SectionContent
                                audioUrl={currentPart.audioUrl}
                                passage={currentPart.passage}
                                imageUrl={currentPart.imageUrl}
                            />
                        )}
                        {renderQuestion()}
                    </div>
                </div>
            </div>

            {/* Bottom Navigation */}
            <BottomNavigation />
        </div>
    );
}
