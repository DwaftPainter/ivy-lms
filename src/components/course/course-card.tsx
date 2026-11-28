import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getSkillLabel } from "@/lib/ielts-badges";
import type { EnrolledCourse } from "@/store/enrollment.store";

export function CourseCard({ course }: { course: EnrolledCourse }) {
    const teacherName = [course.teacher?.firstName, course.teacher?.lastName].filter(Boolean).join(" ");
    const { progress } = course;
    const percentage = Math.min(100, Math.max(0, progress?.completionPercentage ?? 0));

    return (
        <Card className="h-full gap-4 p-4">
            <div className="flex gap-3">
                <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-primary/10 text-primary dark:text-red-400">
                    {course.thumbnailUrl ? (
                        <Image src={course.thumbnailUrl} alt="" fill sizes="48px" className="object-cover" />
                    ) : (
                        <BookOpen className="size-5" aria-hidden="true" />
                    )}
                </div>

                <div className="min-w-0">
                    <h2 className="wrap-anywhere text-base leading-snug font-semibold">{course.title}</h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Badge variant="secondary">{getSkillLabel(course.skill)}</Badge>
                        {teacherName && <p className="wrap-anywhere text-xs text-text-primary">{teacherName}</p>}
                    </div>
                </div>
            </div>

            <div className="mt-auto space-y-2">
                <div className="flex justify-between gap-2 text-sm">
                    <span>Progress</span>
                    <span className="font-medium tabular-nums">{percentage}%</span>
                </div>
                <div role="progressbar" aria-label={`Progress for ${course.title}`} aria-valuenow={percentage} className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
                </div>
                {progress && (
                    <p className="text-xs text-text-primary">
                        {progress.completedSessions}/{progress.totalSessions} sessions
                        {" · "}
                        {progress.completedAssignments}/{progress.totalAssignments} assignments
                    </p>
                )}
            </div>

            <div className="border-t pt-3">
                <Link
                    href={`/courses/${encodeURIComponent(course.courseId)}`}
                    aria-label={`View course: ${course.title}`}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-sm text-sm font-medium text-primary dark:text-red-400 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    View course <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>
        </Card>
    );
}
