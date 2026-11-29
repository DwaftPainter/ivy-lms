import type { Metadata } from "next";
import { AdminLayoutShell } from "@/features/portal/components/portal-shells";
import { PRIVATE_ROBOTS } from "@/shared/lib/seo";

export const metadata: Metadata = {
    title: "Admin Portal",
    description: "Manage IVY LMS teachers, IELTS courses, and class sessions.",
    robots: PRIVATE_ROBOTS
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
