import type { Metadata } from "next";
import { StudentLayoutShell } from "@/features/portal/components/portal-shells";
import { PRIVATE_ROBOTS } from "@/shared/lib/seo";

export const metadata: Metadata = {
    title: "Student Portal",
    description:
        "View your IELTS study plan, enrolled courses, schedule, and lesson resources on IVY LMS.",
    robots: PRIVATE_ROBOTS
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return <StudentLayoutShell>{children}</StudentLayoutShell>;
}
