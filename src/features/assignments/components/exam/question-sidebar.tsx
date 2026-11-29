"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";

interface QuestionSidebarProps {
    onSelectQuestion?: () => void;
    className?: string;
}

export function QuestionSidebar({ onSelectQuestion, className }: QuestionSidebarProps) {
    const parts = useAssignmentSessionStore((state) => state.parts);
    const partIndex = useAssignmentSessionStore((state) => state.currentPartIndex);
    const questionIndex = useAssignmentSessionStore((state) => state.currentQuestionIndex);
    const answers = useAssignmentSessionStore((state) => state.answers);
    const goToQuestion = useAssignmentSessionStore((state) => state.goToQuestion);
    const [expanded, setExpanded] = useState<Record<number, boolean>>({});

    return (
        <nav aria-label="Jump to a question" className={cn("overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-muted-foreground/40", className)}>
            <div className="divide-y">
                {parts.map((part, index) => {
                    const firstNumber = parts.slice(0, index).reduce((number, previous) => number + previous.questions.length, 1);
                    const isOpen = expanded[index] ?? partIndex === index;
                    const answered = part.questions.filter((question) => Boolean(answers[question.id]?.trim())).length;

                    return (
                        <div key={part.id} className="p-3">
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => setExpanded((previous) => ({ ...previous, [index]: !isOpen }))}
                                className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md px-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                                <span className="min-w-0">
                                    <span className="block wrap-anywhere text-sm font-medium">{part.title}</span>
                                    <span className="block text-xs text-muted-foreground tabular-nums">
                                        {answered} of {part.questions.length} answered
                                    </span>
                                </span>
                                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground", isOpen && "rotate-180")} aria-hidden="true" />
                            </button>

                            {isOpen && (
                                <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5">
                                    {part.questions.map((question, indexInPart) => {
                                        const number = firstNumber + indexInPart;
                                        const isAnswered = Boolean(answers[question.id]?.trim());
                                        const isCurrent = index === partIndex && indexInPart === questionIndex;

                                        return (
                                            <button
                                                key={question.id}
                                                type="button"
                                                onClick={() => {
                                                    goToQuestion(index, indexInPart);
                                                    onSelectQuestion?.();
                                                }}
                                                aria-current={isCurrent ? "step" : undefined}
                                                aria-label={`Question ${number}, ${part.title}, ${isAnswered ? "answered" : "unanswered"}`}
                                                className={cn(
                                                    "inline-flex min-h-10 items-center justify-center gap-0.5 rounded-md border px-1 text-sm font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                                                    isCurrent
                                                        ? "border-brand-accent bg-primary/10 text-brand-accent"
                                                        : "bg-card text-foreground hover:bg-muted"
                                                )}
                                            >
                                                {number}
                                                {isAnswered && <Check className="size-3 shrink-0" aria-hidden="true" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </nav>
    );
}
