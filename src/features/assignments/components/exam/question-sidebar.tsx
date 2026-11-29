"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { cn } from "@/shared/lib/utils";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";
import { ChevronDown, ChevronUp, CheckCircle2, Circle } from "lucide-react";

interface QuestionSidebarProps {
    isCollapsed?: boolean;
    onSelectQuestion?: () => void;
}

export function QuestionSidebar({ isCollapsed, onSelectQuestion }: QuestionSidebarProps) {
    const {
        parts,
        currentPartIndex,
        currentQuestionIndex,
        answers,
        goToQuestion
    } = useAssignmentSessionStore();

    const [toggledParts, setToggledParts] = useState<Record<number, boolean>>({});

    const togglePart = (index: number, currentExpanded: boolean) => {
        setToggledParts((prev) => ({
            ...prev,
            [index]: !currentExpanded
        }));
    };

    const isQuestionAnswered = (questionId: string) => {
        const answer = answers[questionId];
        return answer && answer.trim().length > 0;
    };

    if (isCollapsed) {
        return (
            <div className="w-12 bg-card border-r border-border flex flex-col items-center py-4 gap-2">
                {parts.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToQuestion(index, 0)}
                        className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                            currentPartIndex === index
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                        )}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <Card className="h-full border-0 rounded-none bg-muted/30">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold">Question List</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-200px)]">
                    <div className="px-4 pb-4 space-y-2">
                        {parts.map((part, partIndex) => {
                            const isExpanded = toggledParts[partIndex] ?? currentPartIndex === partIndex;
                            const isActive = currentPartIndex === partIndex;

                            return (
                                <div
                                    key={part.id}
                                    className={cn(
                                        "rounded-lg overflow-hidden",
                                        isActive && "bg-card shadow-sm"
                                    )}
                                >
                                    <button
                                        type="button"
                                        onClick={() => togglePart(partIndex, isExpanded)}
                                        aria-expanded={isExpanded}
                                        className={cn(
                                            "w-full px-3 py-2 flex items-center justify-between text-left",
                                            "hover:bg-muted/50 transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                                            isActive && "bg-card"
                                        )}
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className={cn(
                                                "font-medium text-sm truncate",
                                                isActive ? "text-foreground" : "text-muted-foreground"
                                            )}>
                                                {part.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {part.questions.length} question{part.questions.length !== 1 ? "s" : ""}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {isExpanded ? (
                                                <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
                                            ) : (
                                                <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                                            )}
                                        </div>
                                    </button>

                                    {/* Questions in this part */}
                                    {isExpanded && (
                                        <div className="flex flex-col gap-1 px-2 pb-2">
                                            {part.questions.map((question, qIndex) => {
                                                const isCurrent =
                                                    currentPartIndex === partIndex &&
                                                    currentQuestionIndex === qIndex;
                                                const isAnswered = isQuestionAnswered(question.id);

                                                return (
                                                    <button
                                                        key={question.id}
                                                        type="button"
                                                        onClick={() => {
                                                            goToQuestion(partIndex, qIndex);
                                                            onSelectQuestion?.();
                                                        }}
                                                        aria-current={isCurrent ? "step" : undefined}
                                                        aria-label={`Question ${qIndex + 1}, ${part.title}${isAnswered ? ", answered" : ", unanswered"}`}
                                                        className={cn(
                                                            "w-full px-3 py-2 flex items-center gap-2 rounded-md text-left",
                                                            "transition-colors text-sm focus-visible:outline-2 focus-visible:outline-ring",
                                                            isCurrent
                                                                ? "bg-primary/10 text-brand-accent font-medium"
                                                                : "hover:bg-muted/50 text-muted-foreground",
                                                            isAnswered && !isCurrent && "text-foreground"
                                                        )}
                                                    >
                                                        {isAnswered ? (
                                                            <CheckCircle2 className="size-4 text-status-success-fg shrink-0" aria-hidden="true" />
                                                        ) : (
                                                            <Circle className="size-4 shrink-0" aria-hidden="true" />
                                                        )}
                                                        <span className="truncate flex-1">
                                                            Question {qIndex + 1}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
