"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { Label } from "@/shared/ui/label";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import { Question } from "@/features/assignments/store/assignment-session.store";
import { Eye } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface ReadingQuestionProps {
    question: Question;
    answer: string;
    onAnswerChange: (value: string) => void;
    questionNumber: number;
    isSubmitted?: boolean;
}

export function ReadingQuestion({ question, answer, onAnswerChange, questionNumber, isSubmitted }: ReadingQuestionProps) {
    const [showHint, setShowHint] = useState(false);

    const renderQuestionInput = () => {
        switch (question.type) {
            case "multiple_choice":
                return (
                    <RadioGroup
                        value={answer || ""}
                        onValueChange={onAnswerChange}
                        disabled={isSubmitted}
                        className="flex flex-col gap-2"
                    >
                        {question.options?.map((option, index) => {
                            const optionId = `${question.id}-opt-${index}`;
                            return (
                                <div
                                    key={index}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-lg border transition-colors",
                                        !isSubmitted && "hover:bg-muted/50 cursor-pointer",
                                        answer === option && "border-primary bg-primary/5"
                                    )}
                                >
                                    <RadioGroupItem value={option} id={optionId} />
                                    <Label
                                        htmlFor={optionId}
                                        className="flex-1 cursor-pointer font-normal [overflow-wrap:anywhere]"
                                    >
                                        {option}
                                    </Label>
                                </div>
                            );
                        })}
                    </RadioGroup>
                );

            case "true_false":
                return (
                    <RadioGroup
                        value={answer || ""}
                        onValueChange={onAnswerChange}
                        disabled={isSubmitted}
                        className="flex flex-wrap gap-2.5 sm:gap-4"
                    >
                        {["True", "False", "Not Given"].map((option) => {
                            const tfId = `${question.id}-tf-${option.replace(/\s+/g, "-")}`;
                            return (
                                <div
                                    key={option}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
                                        !isSubmitted && "hover:bg-muted/50 cursor-pointer",
                                        answer === option && "border-primary bg-primary/5"
                                    )}
                                >
                                    <RadioGroupItem value={option} id={tfId} />
                                    <Label htmlFor={tfId} className="cursor-pointer font-normal">
                                        {option}
                                    </Label>
                                </div>
                            );
                        })}
                    </RadioGroup>
                );

            case "fill_blank":
                return (
                    <div className="flex flex-col gap-4">
                        <Input
                            value={answer || ""}
                            onChange={(e) => onAnswerChange(e.target.value)}
                            disabled={isSubmitted}
                            aria-label={`Answer for question ${questionNumber}`}
                            placeholder="Type your answer here"
                            className="max-w-md"
                        />
                    </div>
                );

            case "matching":
                return (
                    <select
                        value={answer || ""}
                        onChange={(e) => onAnswerChange(e.target.value)}
                        disabled={isSubmitted}
                        aria-label={`Answer for question ${questionNumber}`}
                        className="h-10 w-full max-w-md rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
                    >
                        <option value="">Select an answer</option>
                        {question.options?.map((option, index) => (
                            <option key={index} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                );

            default:
                return (
                    <Textarea
                        value={answer || ""}
                        onChange={(e) => onAnswerChange(e.target.value)}
                        disabled={isSubmitted}
                        aria-label={`Answer for question ${questionNumber}`}
                        placeholder="Type your answer here"
                        className="min-h-[120px]"
                    />
                );
        }
    };

    return (
        <Card className="border-border shadow-md dark:shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="text-lg font-medium leading-relaxed">
                            <span className="text-brand-accent font-semibold mr-2">
                                {questionNumber}.
                            </span>
                            {question.prompt}
                        </CardTitle>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowHint(!showHint)}
                        aria-label={showHint ? "Hide passage hint" : "Show passage hint"}
                        aria-expanded={showHint}
                        className={cn(
                            "shrink-0",
                            showHint && "text-brand-accent"
                        )}
                    >
                        <Eye className="size-4" aria-hidden="true" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {renderQuestionInput()}

                {showHint && question.passage && (
                    <div className="mt-4 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                        <p className="font-medium mb-2">Relevant passage:</p>
                        {question.passage}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// Need to import Textarea for default case
import { Textarea } from "@/shared/ui/textarea";
