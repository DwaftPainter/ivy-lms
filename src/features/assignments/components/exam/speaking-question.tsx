"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Spinner } from "@/shared/ui/spinner";
import { cn } from "@/shared/lib/utils";
import { Question } from "@/features/assignments/store/assignment-session.store";
import { Mic, Square, Play, Pause, RotateCcw } from "lucide-react";
import { useAssignmentSessionStore } from "@/features/assignments/store/assignment-session.store";
import { uploadAudio } from "@/shared/lib/upload";
import { toast } from "sonner";

interface SpeakingQuestionProps {
    question: Question;
    answer: string; // This will be the Cloudinary audio URL
    onAnswerChange: (value: string) => void;
    questionNumber: number;
    partTimeLimit?: number; // in seconds
    isSubmitted?: boolean;
    assignmentId?: string;
}

export function SpeakingQuestion({
    question,
    answer,
    onAnswerChange,
    questionNumber,
    partTimeLimit,
    isSubmitted,
    assignmentId
}: SpeakingQuestionProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
    const [cleared, setCleared] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const { startTimer, pauseTimer, tickTimer } = useAssignmentSessionStore();

    const audioUrl = cleared ? recordedUrl : recordedUrl || answer || null;

    useEffect(() => {
        if (isRecording) {
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1);
                tickTimer();
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isRecording, tickTimer]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            pauseTimer();
        }
    }, [isRecording, pauseTimer]);

    // Auto-stop recording when time limit is reached
    useEffect(() => {
        if (isRecording && partTimeLimit && recordingTime >= partTimeLimit) {
            stopRecording();
        }
    }, [recordingTime, partTimeLimit, isRecording, stopRecording]);

    const startRecording = async () => {
        setErrorMessage(null);
        if (
            typeof navigator === "undefined" ||
            !navigator.mediaDevices?.getUserMedia ||
            typeof MediaRecorder === "undefined"
        ) {
            const msg =
                "Microphone recording is not supported in this browser or context. Use HTTPS or a supported browser.";
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const preferredMimeType = "audio/webm;codecs=opus";
            const mediaRecorder = MediaRecorder.isTypeSupported(preferredMimeType)
                ? new MediaRecorder(stream, { mimeType: preferredMimeType })
                : new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

                // Upload to Cloudinary
                setIsUploading(true);
                setErrorMessage(null);

                try {
                    const result = await uploadAudio(
                        audioBlob,
                        `speaking-${question.id}-${Date.now()}.webm`,
                        assignmentId ? `student-audio/${assignmentId}` : "student-audio"
                    );

                    setRecordedUrl(result.url);
                    setCleared(false);
                    onAnswerChange(result.url);
                    toast.success("Recording uploaded successfully");
                } catch (error) {
                    console.error("Upload error:", error);
                    const msg = "Failed to upload recording. Please check your connection and re-record.";
                    setErrorMessage(msg);
                    toast.error(msg);
                } finally {
                    setIsUploading(false);
                }

                // Stop all tracks
                stream.getTracks().forEach((track) => track.stop());
            };

            mediaRecorder.start(1000); // Collect data every second
            setIsRecording(true);
            setRecordingTime(0);
            if (partTimeLimit) {
                startTimer(partTimeLimit);
            }
        } catch (error) {
            console.error("Error accessing microphone:", error);
            const msg = "Could not access microphone. Please allow microphone permission and try again.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    const togglePlayback = async () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            return;
        }
        try {
            await audioRef.current.play();
            setIsPlaying(true);
            setErrorMessage(null);
        } catch {
            setIsPlaying(false);
            setErrorMessage("Could not play back recording.");
        }
    };

    const handlePlaybackEnded = () => {
        setIsPlaying(false);
    };

    const rerecord = () => {
        setRecordedUrl(null);
        setCleared(true);
        setErrorMessage(null);
        onAnswerChange("");
        setRecordingTime(0);
        toast.info("Previous recording cleared. You can now re-record.");
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    return (
        <Card className="border-border shadow-md dark:shadow-lg">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium leading-relaxed">
                    <span className="text-brand-accent font-semibold mr-2">{questionNumber}.</span>
                    {question.prompt}
                </CardTitle>
                {partTimeLimit && (
                    <p className="text-sm text-muted-foreground">Time limit: {formatTime(partTimeLimit)}</p>
                )}
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
                {errorMessage && (
                    <Alert variant="destructive">
                        <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                )}

                {/* Recording Controls */}
                <div className="flex flex-col items-center gap-4">
                    {/* Timer Display */}
                    {isRecording && (
                        <div className="text-4xl font-mono font-bold text-destructive tabular-nums">
                            {formatTime(recordingTime)}
                        </div>
                    )}

                    {/* Upload Progress */}
                    {isUploading && (
                        <div className="flex flex-col items-center gap-2" role="status" aria-live="polite">
                            <Spinner className="size-8 text-brand-accent" aria-hidden="true" />
                            <p className="text-sm text-muted-foreground">Uploading recording...</p>
                        </div>
                    )}

                    {/* Main Recording Button */}
                    {!audioUrl && !isUploading ? (
                        <Button
                            size="lg"
                            onClick={isRecording ? stopRecording : startRecording}
                            variant={isRecording ? "destructive" : "default"}
                            disabled={isSubmitted}
                            aria-label={isRecording ? "Stop recording" : "Start recording"}
                            className={cn("h-16 w-16 rounded-full", isRecording && "animate-pulse motion-reduce:animate-none")}
                        >
                            {isRecording ? <Square className="h-6 w-6" aria-hidden="true" /> : <Mic className="h-6 w-6" aria-hidden="true" />}
                        </Button>
                    ) : (
                        !isUploading && (
                            <div className="flex items-center gap-3">
                                <Button
                                    size="lg"
                                    onClick={togglePlayback}
                                    variant="outline"
                                    aria-label={isPlaying ? "Pause recording" : "Play recording"}
                                    className="h-14 w-14 rounded-full"
                                >
                                    {isPlaying ? (
                                        <Pause className="h-5 w-5" aria-hidden="true" />
                                    ) : (
                                        <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />
                                    )}
                                </Button>
                                {!isSubmitted && (
                                    <Button
                                        size="lg"
                                        onClick={rerecord}
                                        variant="outline"
                                        aria-label="Re-record answer"
                                        className="h-14 w-14 rounded-full"
                                    >
                                        <RotateCcw className="h-5 w-5" aria-hidden="true" />
                                    </Button>
                                )}
                            </div>
                        )
                    )}

                    {/* Status Text */}
                    <p className="text-sm text-muted-foreground">
                        {isSubmitted
                            ? audioUrl
                                ? "Your response has been submitted. You can play to review."
                                : "No recording submitted"
                            : isUploading
                              ? "Uploading..."
                              : isRecording
                                ? "Recording... Click to stop"
                                : audioUrl
                                  ? "Recording saved to cloud. Play to review or re-record."
                                  : "Click the microphone to start recording"}
                    </p>
                </div>

                {/* Audio Playback */}
                {audioUrl && !isUploading && (
                    <div className="bg-muted/50 rounded-lg p-4">
                        <audio
                            ref={audioRef}
                            src={audioUrl}
                            onEnded={handlePlaybackEnded}
                            className="w-full"
                            controls
                        />
                    </div>
                )}

                {/* Guidelines */}
                {!isSubmitted && (
                    <div className="bg-muted/30 rounded-lg p-4 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground mb-2">Tips:</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li>Speak clearly and at a natural pace</li>
                            <li>Try to use a variety of vocabulary and grammar structures</li>
                            <li>If you make a mistake, just continue speaking</li>
                            <li>Recordings are automatically uploaded to cloud storage</li>
                        </ul>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
