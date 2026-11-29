"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdminGuard } from "@/features/admin/components/admin-guard";
import AuthGuard from "@/features/auth/components/auth-guard";
import { AppShell } from "@/features/portal/components/app-shell";
import { adminSidebarNavConfig } from "@/features/portal/config/admin/side-bar-config";
import { sidebarNavConfig } from "@/features/portal/config/student/side-bar-config";
import { teacherSidebarNavConfig } from "@/features/portal/config/teacher/side-bar-config";

export function StudentLayoutShell({ children }: { children: ReactNode }) {
    return (
        <AuthGuard>
            <AppShell navMain={sidebarNavConfig} homeUrl="/dashboard">
                {children}
            </AppShell>
        </AuthGuard>
    );
}

export function TeacherLayoutShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    const isBuilderPage = pathname?.includes("/teacher/assignments/builder");
    const isGraderPage =
        pathname?.includes("/teacher/assignments/") && pathname?.includes("/grade");

    const mainClassName = isBuilderPage
        ? "flex flex-col overflow-hidden"
        : isGraderPage
          ? "flex flex-col xl:overflow-hidden"
          : undefined;

    return (
        <AuthGuard>
            <AppShell
                navMain={teacherSidebarNavConfig}
                homeUrl="/teacher"
                mainClassName={mainClassName}
            >
                {children}
            </AppShell>
        </AuthGuard>
    );
}

export function AdminLayoutShell({ children }: { children: ReactNode }) {
    return (
        <AdminGuard>
            <AppShell navMain={adminSidebarNavConfig} homeUrl="/admin" useWipWrapper={false}>
                {children}
            </AppShell>
        </AdminGuard>
    );
}
