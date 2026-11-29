"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";

interface BottomNavigationProps {
    currentQuestion: number;
    totalQuestions: number;
    questionPicker: ReactNode;
}

export function BottomNavigation({ currentQuestion, totalQuestions, questionPicker }: BottomNavigationProps) {
    const previousQuestion = useAssignmentSessionStore((state) => state.previousQuestion);
    const nextQuestion = useAssignmentSessionStore((state) => state.nextQuestion);

    return (
        <nav
            aria-label="Question navigation"
            className="shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)]"
        >
            <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-2.5 sm:px-6 lg:px-8">
                <Button
                    variant="outline"
                    onClick={previousQuestion}
                    disabled={currentQuestion <= 1}
                    aria-label="Previous question"
                    className="min-h-10 justify-self-start"
                >
                    <ChevronLeft aria-hidden="true" />
                    <span className="hidden sm:inline">Previous</span>
                </Button>

                {questionPicker}
                <span className="hidden text-sm text-muted-foreground tabular-nums lg:inline">
                    Question {currentQuestion} of {totalQuestions}
                </span>

                <Button
                    variant="outline"
                    onClick={nextQuestion}
                    disabled={currentQuestion >= totalQuestions}
                    aria-label="Next question"
                    className="min-h-10 justify-self-end"
                >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight aria-hidden="true" />
                </Button>
            </div>
        </nav>
    );
}
