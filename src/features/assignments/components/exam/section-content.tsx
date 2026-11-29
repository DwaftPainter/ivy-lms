"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Slider } from "@/shared/ui/slider";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Play, Pause, Volume2, Headphones, BookOpen, RotateCcw } from "lucide-react";

interface SectionContentProps {
    audioUrl?: string;
    passage?: string;
    imageUrl?: string;
    title?: string;
}

export function SectionContent({ audioUrl, passage, imageUrl, title }: SectionContentProps) {
    const illustrationUrl = imageUrl?.trim();
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(80);
    const [audioStatus, setAudioStatus] = useState<"loading" | "ready" | "error">("loading");
    const [audioError, setAudioError] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const initAudio = useCallback((url: string) => {
        audioRef.current?.pause();
        const audio = new Audio(url);
        audio.volume = volume / 100;
        audioRef.current = audio;

        const handleLoadStart = () => {
            setAudioStatus("loading");
            setAudioError(null);
        };
        const handleReady = () => {
            setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
            setAudioStatus("ready");
            setAudioError(null);
        };
        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime || 0);
        };
        const handleEnded = () => {
            setIsPlaying(false);
        };
        const handleError = () => {
            setIsPlaying(false);
            setAudioStatus("error");
            setAudioError("Could not load audio. Check your connection and try again.");
        };

        audio.addEventListener("loadstart", handleLoadStart);
        audio.addEventListener("loadedmetadata", handleReady);
        audio.addEventListener("canplay", handleReady);
        audio.addEventListener("timeupdate", handleTimeUpdate);
        audio.addEventListener("ended", handleEnded);
        audio.addEventListener("error", handleError);

        return () => {
            audio.removeEventListener("loadstart", handleLoadStart);
            audio.removeEventListener("loadedmetadata", handleReady);
            audio.removeEventListener("canplay", handleReady);
            audio.removeEventListener("timeupdate", handleTimeUpdate);
            audio.removeEventListener("ended", handleEnded);
            audio.removeEventListener("error", handleError);
            audio.pause();
            audioRef.current = null;
        };
    }, [volume]);

    useEffect(() => {
        if (!audioUrl) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setAudioStatus("loading");
        setAudioError(null);
        return initAudio(audioUrl);
    }, [audioUrl, initAudio]);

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
            setAudioError("Audio playback was blocked or unavailable. Try again.");
        }
    };

    const handleRetryAudio = () => {
        if (!audioUrl) return;
        setAudioStatus("loading");
        setAudioError(null);
        audioRef.current?.load();
    };

    const handleSeek = (value: number[]) => {
        if (audioRef.current) {
            audioRef.current.currentTime = value[0];
            setCurrentTime(value[0]);
        }
    };

    const handleVolumeChange = (value: number[]) => {
        if (audioRef.current) {
            audioRef.current.volume = value[0] / 100;
            setVolume(value[0]);
        }
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    const hasContent = audioUrl || passage || imageUrl;
    if (!hasContent) return null;

    return (
        <Card className="gap-0 py-0 shadow-md dark:shadow-lg">
            <CardHeader className="border-b px-4 py-3 sm:px-5">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    {audioUrl && <Headphones className="h-4 w-4" aria-hidden="true" />}
                    {passage && !audioUrl && <BookOpen className="h-4 w-4" aria-hidden="true" />}
                    {title || (audioUrl ? "Listening audio" : passage ? "Reading passage" : "Task image")}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-5">
                {/* Audio Player */}
                {audioUrl && (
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
                                        aria-label={isPlaying ? "Pause section audio" : "Play section audio"}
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
                                            aria-label="Section audio progress"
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
                                        aria-label="Section audio volume"
                                        onValueChange={handleVolumeChange}
                                        className="w-24"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* The browser sizes uploaded images from their intrinsic dimensions. */}
                {illustrationUrl && (
                    <div className="rounded-lg overflow-hidden border">
                        <Image
                            src={illustrationUrl}
                            alt="Section illustration"
                            width={0}
                            height={0}
                            unoptimized
                            className="w-full h-auto max-h-[400px] object-contain bg-muted"
                        />
                    </div>
                )}

                {/* Passage Text */}
                {passage && (
                    <p className="max-w-[75ch] wrap-anywhere whitespace-pre-wrap text-sm leading-7 text-foreground sm:text-base">
                        {passage}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
