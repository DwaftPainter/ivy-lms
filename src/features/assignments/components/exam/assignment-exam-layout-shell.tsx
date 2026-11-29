"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, HelpCircle, Maximize2, Minimize2, X } from "lucide-react";
import AuthGuard from "@/features/auth/components/auth-guard";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/shared/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/shared/ui/dropdown-menu";
import { STATUS_SURFACE_CLASSES, getSkillLabel } from "@/shared/lib/ielts-badges";
import { Spinner } from "@/shared/ui/spinner";
import { ThemeToggle } from "@/shared/ui/theme-toggle";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";

type HelpTopic = "instructions" | "time" | "criteria" | "shortcuts" | null;

export function AssignmentExamLayoutShell({ children }: { children: ReactNode }) {
    const params = useParams();
    const router = useRouter();
    const { id } = params;
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [finishDialogOpen, setFinishDialogOpen] = useState(false);
    const [showSubmittedToast, setShowSubmittedToast] = useState(false);
    const [helpTopic, setHelpTopic] = useState<HelpTopic>(null);
    const { currentAssignment, answers, submitAssignment, isSubmitting } =
        useAssignmentSessionStore();
    const isSubmitted = !!currentAssignment?.submission?.submittedAt;

    const handleGoBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
        } else {
            router.push("/assignments");
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
        } else {
            document.exitFullscreen().then(() => setIsFullscreen(false));
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
            useAssignmentSessionStore.getState().clearSession();
        };
    }, []);

    const handleFinish = async () => {
        if (!id) return;
        try {
            await submitAssignment(id as string);
            setFinishDialogOpen(false);
            setShowSubmittedToast(true);
            setTimeout(() => setShowSubmittedToast(false), 3000);
        } catch {
            // Error handled in store
        }
    };

    const hasAnswers = Object.values(answers).some((a) => a && a.trim().length > 0);

    return (
        <AuthGuard>
            <>
                <div className="flex h-dvh min-w-0 flex-col overflow-hidden bg-background">
                    <header className="relative z-30 shrink-0 border-b bg-card">
                        <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-2 sm:px-6 lg:px-8">
                            <div className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-auto sm:gap-3">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleGoBack}
                                    aria-label="Go back"
                                    className="shrink-0"
                                >
                                    <ArrowLeft className="size-5" aria-hidden="true" />
                                </Button>
                                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                    <h1 className="line-clamp-2 min-w-0 wrap-anywhere text-base font-semibold tracking-tight text-foreground sm:text-lg">
                                        {currentAssignment?.title || "Assignment"}
                                    </h1>
                                    {currentAssignment?.skill && (
                                        <Badge
                                            variant="secondary"
                                            className="shrink-0"
                                        >
                                            {getSkillLabel(currentAssignment.skill)}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-wrap items-center gap-1.5 sm:flex-none sm:gap-2">
                                <ThemeToggle />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={toggleFullscreen}
                                    aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                                    className="size-8"
                                >
                                    {isFullscreen ? (
                                        <Minimize2 className="size-4" aria-hidden="true" />
                                    ) : (
                                        <Maximize2 className="size-4" aria-hidden="true" />
                                    )}
                                </Button>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            aria-label="Assignment help"
                                            className="h-8 gap-1 px-2 sm:px-3"
                                        >
                                            <HelpCircle className="size-4" aria-hidden="true" />
                                            <span className="hidden sm:inline">Help</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                        <DropdownMenuItem onSelect={() => setHelpTopic("instructions")}>
                                            Assignment Instructions
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => setHelpTopic("time")}>
                                            Time Guidelines
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => setHelpTopic("criteria")}>
                                            Grading Criteria
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => setHelpTopic("shortcuts")}>
                                            Navigation Tips
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {isSubmitted ? (
                                    <Badge className={`ml-auto px-3 py-1 ${STATUS_SURFACE_CLASSES.success}`}>
                                        <CheckCircle2 className="mr-1 size-4" aria-hidden="true" />
                                        Submitted
                                    </Badge>
                                ) : (
                                    <Button
                                        size="sm"
                                        onClick={() => setFinishDialogOpen(true)}
                                        disabled={!hasAnswers || isSubmitting}
                                        className="ml-auto"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Spinner data-icon="inline-start" aria-hidden="true" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Submit"
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="min-h-0 min-w-0 flex-1 overflow-auto">{children}</main>

                    <Dialog open={finishDialogOpen} onOpenChange={setFinishDialogOpen}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Submit Assignment?</DialogTitle>
                                <DialogDescription>
                                    Are you sure you want to submit? You will not be able to edit
                                    after submission.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2">
                                <Button variant="outline" onClick={() => setFinishDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleFinish} disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Spinner data-icon="inline-start" aria-hidden="true" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Submit"
                                    )}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={helpTopic !== null} onOpenChange={(open) => !open && setHelpTopic(null)}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {helpTopic === "instructions" && "Assignment Instructions"}
                                    {helpTopic === "time" && "Time Guidelines"}
                                    {helpTopic === "criteria" && "Grading Criteria"}
                                    {helpTopic === "shortcuts" && "Navigation Tips"}
                                </DialogTitle>
                                <DialogDescription>
                                    {currentAssignment?.title || "Current IELTS assignment"}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col gap-3 text-sm text-foreground">
                                {helpTopic === "instructions" && (
                                    <>
                                        <p className="leading-relaxed text-muted-foreground">
                                            {currentAssignment?.instructions ||
                                                currentAssignment?.description ||
                                                "Read each prompt carefully and complete all parts before submitting."}
                                        </p>
                                    </>
                                )}
                                {helpTopic === "time" && (
                                    <p className="leading-relaxed text-muted-foreground">
                                        Keep track of the session timer while working through each part.
                                        Your in-progress responses are saved automatically in this session
                                        as you switch questions or resize the screen.
                                    </p>
                                )}
                                {helpTopic === "criteria" && (
                                    currentAssignment?.rubric?.criteria?.length ? (
                                        <ul className="flex flex-col gap-2">
                                            {currentAssignment.rubric.criteria.map((c) => (
                                                <li key={c.id} className="rounded-md border p-2.5">
                                                    <div className="flex items-center justify-between gap-2 font-medium">
                                                        <span>{c.name}</span>
                                                        <span className="text-xs text-muted-foreground tabular-nums">
                                                            Max {c.maxScore}
                                                        </span>
                                                    </div>
                                                    {c.description && (
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            {c.description}
                                                        </p>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="leading-relaxed text-muted-foreground">
                                            Submissions are evaluated against standard IELTS task criteria
                                            (maximum score: {currentAssignment?.maxScore ?? 9}).
                                        </p>
                                    )
                                )}
                                {helpTopic === "shortcuts" && (
                                    <p className="leading-relaxed text-muted-foreground">
                                        Use Previous and Next in the bottom bar, or open the Question
                                        List to jump directly between parts and questions.
                                    </p>
                                )}
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setHelpTopic(null)}>
                                    Close
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                {showSubmittedToast && (
                    <div
                        className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2"
                        role="status"
                        aria-live="polite"
                    >
                        <div className="flex items-center gap-2 rounded-lg bg-status-success-solid px-4 py-3 text-white shadow-lg animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none">
                            <CheckCircle2 className="size-5" aria-hidden="true" />
                            <span className="font-medium">Assignment submitted successfully!</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Dismiss notification"
                                className="size-6 text-white hover:bg-white/20"
                                onClick={() => setShowSubmittedToast(false)}
                            >
                                <X className="size-4" aria-hidden="true" />
                            </Button>
                        </div>
                    </div>
                )}
            </>
        </AuthGuard>
    );
}
