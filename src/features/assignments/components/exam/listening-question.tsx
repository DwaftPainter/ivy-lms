"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { Label } from "@/shared/ui/label";
import { Button } from "@/shared/ui/button";
import { Slider } from "@/shared/ui/slider";

import { cn } from "@/shared/lib/utils";
import { Question } from "@/features/assignments/store/assignment-session.store";
import { Alert, AlertDescription } from "@/shared/ui/alert";

import { Headphones, Volume2, Play, Pause, RotateCcw } from "lucide-react";

interface ListeningQuestionProps {
    question: Question;
    answer: string;
    onAnswerChange: (value: string) => void;
    questionNumber: number;
    audioUrl?: string;
    passage?: string;
    isSubmitted?: boolean;
}

export function ListeningQuestion({
    question,
    answer,
    onAnswerChange,
    questionNumber,
    audioUrl,
    passage,
    isSubmitted
}: ListeningQuestionProps) {
    // ================= AUDIO STATE =================
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(100);
    const [audioStatus, setAudioStatus] = useState<"loading" | "ready" | "error">("loading");
    const [audioError, setAudioError] = useState<string | null>(null);

    // ================= AUDIO LOGIC =================
    const togglePlay = async () => {
        if (!audioRef.current || audioStatus === "error") return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            return;
        }
        try {
            await audioRef.current.play();
            setIsPlaying(true);
            setAudioError(null);
        } catch {
            setIsPlaying(false);
            setAudioStatus("error");
            setAudioError("Could not play audio. Please retry.");
        }
    };

    const handleRetryAudio = () => {
        if (!audioRef.current) return;
        setAudioStatus("loading");
        setAudioError(null);
        audioRef.current.load();
    };

    const handleSeek = (value: number[]) => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = value[0];
        setCurrentTime(value[0]);
    };

    const handleVolumeChange = (value: number[]) => {
        if (!audioRef.current) return;
        const vol = value[0] / 100;
        audioRef.current.volume = vol;
        setVolume(value[0]);
    };

    const formatTime = (time: number) => {
        if (!time) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60)
            .toString()
            .padStart(2, "0");
        return `${minutes}:${seconds}`;
    };

    // ================= AUDIO EVENTS =================
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const setMeta = () => {
            setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
            setAudioStatus("ready");
            setAudioError(null);
        };
        const onEnd = () => setIsPlaying(false);
        const onError = () => {
            setIsPlaying(false);
            setAudioStatus("error");
            setAudioError("Could not load audio track. Please try again.");
        };

        audio.addEventListener("timeupdate", updateTime);
        audio.addEventListener("loadedmetadata", setMeta);
        audio.addEventListener("canplay", setMeta);
        audio.addEventListener("ended", onEnd);
        audio.addEventListener("error", onError);

        return () => {
            audio.removeEventListener("timeupdate", updateTime);
            audio.removeEventListener("loadedmetadata", setMeta);
            audio.removeEventListener("canplay", setMeta);
            audio.removeEventListener("ended", onEnd);
            audio.removeEventListener("error", onError);
        };
    }, [audioUrl]);

    // Reset when audio changes
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsPlaying(false);
        setCurrentTime(0);
        setAudioStatus("loading");
        setAudioError(null);
    }, [audioUrl]);

    // ================= QUESTION INPUT =================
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
                            const optionId = `${question.id}-listen-opt-${index}`;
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
                                        className="flex-1 cursor-pointer font-normal"
                                    >
                                        {option}
                                    </Label>
                                </div>
                            );
                        })}
                    </RadioGroup>
                );

            case "fill_blank":
            default:
                return (
                    <Input
                        value={answer || ""}
                        onChange={(e) => onAnswerChange(e.target.value)}
                        disabled={isSubmitted}
                        aria-label={`Answer for question ${questionNumber}`}
                        placeholder="Type your answer here"
                        className="max-w-md"
                    />
                );
        }
    };

    // ================= UI =================
    return (
        <Card className="border-border shadow-md dark:shadow-lg">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium leading-relaxed">
                    <span className="text-brand-accent font-semibold mr-2">
                        {questionNumber}.
                    </span>
                    {question.prompt}
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Hidden Audio */}
                {audioUrl && (
                    <audio ref={audioRef} src={audioUrl} preload="metadata" />
                )}

                {/* Passage */}
                {passage && (
                    <div className="bg-muted/30 rounded-lg p-4 border">
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Headphones className="h-4 w-4" />
                            Listening Context
                        </h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {passage}
                        </p>
                    </div>
                )}

                {/* Audio Player */}
                {audioUrl ? (
                    <div className="bg-muted/50 rounded-lg p-4 flex flex-col gap-3">
                        {audioError ? (
                            <Alert variant="destructive">
                                <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                                    <span>{audioError}</span>
                                    <Button type="button" variant="outline" size="sm" onClick={handleRetryAudio}>
                                        <RotateCcw className="size-3.5" aria-hidden="true" />
                                        Retry audio
                                    </Button>
                                </AlertDescription>
                            </Alert>
                        ) : (
                            <>
                                <div className="flex items-center gap-3">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={togglePlay}
                                        disabled={audioStatus === "loading" && duration === 0}
                                        aria-label={isPlaying ? "Pause audio" : "Play audio"}
                                        className="h-10 w-10 shrink-0"
                                    >
                                        {isPlaying ? (
                                            <Pause className="h-4 w-4" aria-hidden="true" />
                                        ) : (
                                            <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                                        )}
                                    </Button>

                                    <div className="flex-1 min-w-0">
                                        <Slider
                                            value={[currentTime]}
                                            max={duration || 100}
                                            step={1}
                                            aria-label="Audio progress"
                                            onValueChange={handleSeek}
                                            className="w-full"
                                        />
                                    </div>

                                    <span className="text-sm text-muted-foreground min-w-[80px] text-right tabular-nums">
                                        {audioStatus === "loading" && duration === 0
                                            ? "Loading..."
                                            : `${formatTime(currentTime)} / ${formatTime(duration)}`}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Volume2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                    <Slider
                                        value={[volume]}
                                        max={100}
                                        step={1}
                                        aria-label="Audio volume"
                                        onValueChange={handleVolumeChange}
                                        className="w-24"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="bg-muted/50 rounded-lg p-4 flex items-center gap-3 text-sm text-muted-foreground">
                        <Headphones className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>Use the section audio player above for this question.</span>
                    </div>
                )}

                {/* Answer */}
                {renderQuestionInput()}
            </CardContent>
        </Card>
    );
}