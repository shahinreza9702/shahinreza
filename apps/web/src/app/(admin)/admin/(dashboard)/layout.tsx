
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import AdminAuthGuard from "@/components/admin/admin-auth-guard";
import { apiRequest } from "@/lib/api";

interface LogoutResponse {
    success: boolean;
    message: string;
}

interface AdminContactsResponse {
    success: boolean;
    data: unknown[];
    unreadCount: number;
}

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const navigation = [
    {
        label: "Overview",
        href: "/admin",
    },
    {
        label: "Homepage",
        href: "/admin/homepage",
    },
    {
        label: "Inbox",
        href: "/admin/contacts",
    },
    {
        label: "Blogs",
        href: "/admin/blogs",
    },
    {
        label: "Projects",
        href: "/admin/projects",
    },
    {
        label: "Skills",
        href: "/admin/skills",
    },
    {
        label: "Experience",
        href: "/admin/experiences",
    },
    {
        label: "Education",
        href: "/admin/education",
    },
];

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();

    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await apiRequest<AdminContactsResponse>(
                "/admin/contacts?view=inbox&limit=1",
            );

            setUnreadCount(response.unreadCount);
        } catch {
            // Keep the dashboard usable if unread count cannot be loaded.
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            void fetchUnreadCount();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [fetchUnreadCount, pathname]);

    const handleLogout = async () => {
        setLoggingOut(true);
        setLogoutError("");

        try {
            await apiRequest<LogoutResponse>("/auth/logout", {
                method: "POST",
            });

            router.replace("/admin/login");
            router.refresh();
        } catch (error) {
            setLogoutError(
                error instanceof Error
                    ? error.message
                    : "Unable to logout. Please try again.",
            );

            setLoggingOut(false);
        }
    };

    const isActive = (href: string) => {
        if (href === "/admin") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const navigationLinks = (mobile = false) =>
        navigation.map((item) => {
            const active = isActive(item.href);

            return (
                <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${active
                        ? "border border-primary/20 bg-primary/10 text-primary"
                        : "text-muted hover:bg-surface-elevated hover:text-white"
                        } ${mobile ? "shrink-0 whitespace-nowrap" : "w-full"}`}
                >
                    <span>{item.label}</span>

                    {item.href === "/admin/contacts" && unreadCount > 0 && (
                        <span className="ml-3 inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
                </Link>
            );
        });

    return (
        <AdminAuthGuard>
            <div className="flex min-h-screen bg-background">
                {/* Desktop Sidebar */}
                <aside className="hidden w-64 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
                    <div className="border-b border-border px-6 py-6">
                        <Link href="/admin" className="text-xl font-bold">
                            <span className="gradient-text">SR.</span> Admin
                        </Link>

                        <p className="mt-1 text-xs text-muted">
                            Portfolio Management
                        </p>
                    </div>

                    <nav className="flex-1 space-y-2 p-4">
                        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
                            Workspace
                        </p>

                        {navigationLinks()}
                    </nav>

                    <div className="space-y-2 border-t border-border p-4">
                        <Link
                            href="/"
                            className="block rounded-lg px-4 py-3 text-sm text-muted transition-colors hover:bg-surface-elevated hover:text-white"
                        >
                            ← Back to Portfolio
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="w-full rounded-lg px-4 py-3 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-surface px-5 py-3 md:px-8">
                        <div>
                            <p className="text-sm font-semibold">
                                Admin Dashboard
                            </p>

                            <p className="text-xs text-muted">
                                Manage your portfolio content
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-red-400 transition-colors hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 md:hidden"
                        >
                            {loggingOut ? "Logging out..." : "Logout"}
                        </button>

                        <Link
                            href="/"
                            className="hidden rounded-lg border border-border px-4 py-2 text-xs text-muted transition-colors hover:border-primary hover:text-white md:inline-flex"
                        >
                            View Website
                        </Link>
                    </header>

                    {/* Mobile Navigation */}
                    <nav
                        aria-label="Admin navigation"
                        className="flex gap-2 overflow-x-auto border-b border-border bg-surface px-4 py-3 md:hidden"
                    >
                        {navigationLinks(true)}
                    </nav>

                    {logoutError && (
                        <div
                            role="alert"
                            className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400 md:mx-8"
                        >
                            {logoutError}
                        </div>
                    )}

                    <main className="flex-1 p-5 md:p-8">
                        {children}
                    </main>
                </div>
            </div>
        </AdminAuthGuard>
    );
}
