import { BookIcon, CalendarDaysIcon, ClipboardListIcon, LayoutGridIcon, SettingsIcon } from "lucide-react";

export const sidebarNavConfig = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutGridIcon },
    { title: "Courses", url: "/courses", icon: BookIcon },
    { title: "Assignments", url: "/assignments", icon: ClipboardListIcon },
    { title: "Schedule", url: "/schedule", icon: CalendarDaysIcon },
    { title: "Settings", url: "/settings", icon: SettingsIcon }
];
