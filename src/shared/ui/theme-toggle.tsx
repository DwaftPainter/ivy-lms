"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

interface ThemeToggleProps {
    variant?: "default" | "header-brand";
    className?: string;
}

export function ThemeToggle({ variant = "default", className }: ThemeToggleProps) {
    const { resolvedTheme, setTheme } = useTheme();
    const isBrandHeader = variant === "header-brand";

    const toggleTheme = () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    };

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle dark/light theme"
            title="Toggle theme"
            className={cn(
                "relative size-8 shrink-0",
                isBrandHeader
                    ? "text-text-secondary hover:bg-white/10 hover:text-text-secondary focus-visible:ring-white/60"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                className
            )}
        >
            <SunIcon className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <MoonIcon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
