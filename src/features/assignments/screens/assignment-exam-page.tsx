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
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger
} from "@/shared/ui/sheet";
import { IeltsSkill, SubmissionStatus } from "@/generated/prisma/enums";
import { getSkillLabel, getStudentSubmissionStatusBadge } from "@/shared/lib/ielts-badges";
import { cn } from "@/shared/lib/utils";
import { CheckCircle2, Info, ListOrdered, RotateCcw } from "lucide-react";

export default function AssignmentPage() {
    const params = useParams();
    const { id } = params;
    const [questionSheetOpen, setQuestionSheetOpen] = useState(false);
    const questionRegionRef = useRef<HTMLDivElement | null>(null);
    const speakingQuestionRef = useRef<HTMLDivElement | null>(null);
    const pickedQuestionRef = useRef(false);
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

    const focusActiveQuestion = useCallback(() => {
        (speakingQuestionRef.current ?? questionRegionRef.current)?.focus();
    }, []);

    useEffect(() => {
        const prev = prevNavRef.current;
        if (
            !questionSheetOpen &&
            prev !== null &&
            (prev.part !== currentPartIndex || prev.question !== currentQuestionIndex)
        ) {
            focusActiveQuestion();
        }
        prevNavRef.current = { part: currentPartIndex, question: currentQuestionIndex };
    }, [currentPartIndex, currentQuestionIndex, focusActiveQuestion, questionSheetOpen]);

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
                                <div
                                    key={q.id}
                                    ref={idx === currentQuestionIndex ? speakingQuestionRef : undefined}
                                    tabIndex={-1}
                                    className="scroll-mt-4 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                    <SpeakingQuestion
                                        question={q}
                                        answer={answers[q.id] || ""}
                                        onAnswerChange={(value) => setAnswer(q.id, value)}
                                        questionNumber={qNumber}
                                        partTimeLimit={currentPart?.timeLimit}
                                        assignmentId={id as string}
                                        isSubmitted={isSubmitted}
                                    />
                                </div>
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
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-6">
                        <div className="flex flex-col gap-4">
                            <Skeleton className="h-40 motion-reduce:animate-none" />
                            <Skeleton className="h-64 motion-reduce:animate-none" />
                        </div>
                        <Skeleton className="hidden h-56 lg:block motion-reduce:animate-none" />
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
    const hasReadingPassage = currentAssignment?.skill === IeltsSkill.READING && Boolean(currentPart?.passage);
    const partDescription = currentPart?.description;
    const showPartDescription = partDescription && partDescription.trim() !== currentAssignment?.instructions?.trim();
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
        <div className="flex h-full min-w-0 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/40">
                <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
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
                        <Card className="border-primary/20 bg-primary/5 shadow-md dark:shadow-lg">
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

                    <div className={cn(
                        "grid min-w-0 gap-5",
                        totalQuestionsCount > 1 && "lg:grid-cols-[minmax(0,1fr)_15rem] xl:grid-cols-[minmax(0,1fr)_17rem]"
                    )}>
                        <div className="flex min-w-0 flex-col gap-4">
                            {currentPart && (
                                <section aria-label="Current part" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b pb-3">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="wrap-anywhere text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                                                {currentPart.title}
                                            </h2>
                                        </div>
                                    {showPartDescription && (
                                            <p className="text-sm sm:text-base text-muted-foreground mt-1 [overflow-wrap:anywhere]">
                                            {partDescription}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {currentAssignment?.skill === IeltsSkill.SPEAKING && <Timer />}
                                        {currentAssignment?.skill === IeltsSkill.WRITING && (
                                            <WritingTimer isSubmitted={isSubmitted} />
                                        )}
                                    </div>
                                </section>
                            )}

                        <div className={cn("grid min-w-0 items-start gap-4", hasReadingPassage && "xl:grid-cols-2")}>
                                <p className="sr-only" aria-live="polite">
                                    {currentPart
                                        ? `${currentPart.title}, Question ${currentQuestionNumber} of ${totalQuestionsCount}`
                                        : ""}
                                </p>
                                {/* Section-level content (audio, passage, image) */}
                                {currentPart && (currentPart.audioUrl || currentPart.passage || currentPart.imageUrl) && (
                                    <div
                                        role={hasReadingPassage ? "region" : undefined}
                                        aria-label={hasReadingPassage ? "Reading passage" : undefined}
                                        tabIndex={hasReadingPassage ? 0 : undefined}
                                        className={cn(
                                            "min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                                            hasReadingPassage && "xl:sticky xl:top-4 xl:max-h-[calc(100dvh-10rem)] xl:overflow-y-auto xl:overscroll-contain xl:scrollbar-thin"
                                        )}
                                    >
                                        <SectionContent
                                            audioUrl={currentPart.audioUrl}
                                            passage={currentPart.passage}
                                            imageUrl={currentPart.imageUrl}
                                        />
                                    </div>
                                )}
                            <div
                                ref={questionRegionRef}
                                tabIndex={-1}
                                role="region"
                                aria-label={currentPart ? `${currentPart.title}, Question ${currentQuestionNumber}` : "Current question"}
                                className="min-w-0 scroll-mt-4 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                                {renderQuestion()}
                            </div>
                            </div>
                        </div>
                    {totalQuestionsCount > 1 && (
                            <aside className="sticky top-4 hidden min-w-0 self-start rounded-xl border bg-card shadow-md dark:shadow-lg lg:block">
                                <h2 className="border-b px-4 py-3 text-sm font-semibold">Questions</h2>
                                <QuestionSidebar className="max-h-[max(10rem,calc(100dvh-13rem))] rounded-b-xl" />
                            </aside>
                        )}
                    </div>
                </div>
            </div>

            {totalQuestionsCount > 1 && (
                <BottomNavigation
                    currentQuestion={currentQuestionNumber}
                    totalQuestions={totalQuestionsCount}
                    questionPicker={
                        <Sheet open={questionSheetOpen} onOpenChange={setQuestionSheetOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    aria-label={`Questions, current question ${currentQuestionNumber} of ${totalQuestionsCount}`}
                                    className="min-h-10 gap-1.5 tabular-nums lg:hidden"
                                >
                                    <ListOrdered aria-hidden="true" />
                                    Questions {currentQuestionNumber}/{totalQuestionsCount}
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="w-[min(20rem,100vw)] gap-0 p-0"
                                onCloseAutoFocus={(event) => {
                                    if (!pickedQuestionRef.current) return;
                                    pickedQuestionRef.current = false;
                                    event.preventDefault();
                                    requestAnimationFrame(focusActiveQuestion);
                                }}
                            >
                                <SheetHeader className="border-b pr-12">
                                    <SheetTitle>Questions</SheetTitle>
                                    <SheetDescription>Choose a question to jump to it.</SheetDescription>
                                </SheetHeader>
                                <QuestionSidebar
                                    className="min-h-0 flex-1"
                                    onSelectQuestion={() => {
                                        pickedQuestionRef.current = true;
                                        setQuestionSheetOpen(false);
                                    }}
                                />
                            </SheetContent>
                        </Sheet>
                    }
                />
            )}
        </div>
    );
}
