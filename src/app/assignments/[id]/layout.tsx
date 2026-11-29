import type { Metadata } from "next";
import { AssignmentExamLayoutShell } from "@/features/assignments/components/exam/assignment-exam-layout-shell";
import { PRIVATE_ROBOTS } from "@/shared/lib/seo";

export const metadata: Metadata = {
    title: "IELTS Practice & Assessment",
    description: "Complete your timed IELTS practice or graded assignment in IVY LMS.",
    robots: PRIVATE_ROBOTS
};

export default function AssignmentLayout({ children }: { children: React.ReactNode }) {
    return <AssignmentExamLayoutShell>{children}</AssignmentExamLayoutShell>;
}
