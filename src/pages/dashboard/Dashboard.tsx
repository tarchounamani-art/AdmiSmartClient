
import { useContext, useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";
import espritLogo from "../../assets/images/logo.svg";
import SidebarItem from "../../components/reusable/sidebarItem";
import { Button } from "../../components/reusable/ui/Button";
import { AuthContext } from "../../context/AuthContext";
import { adminNavigation, candidatNavigation, juryNavigation } from "../../lib/dashboardMenus";

interface DashboardProps {
    role: "ADMIN" | "CANDIDAT" | "JURY";
}

export default function Dashboard({ role }: DashboardProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);
    const menuItems = role === "ADMIN" ? adminNavigation : role === "JURY" ? juryNavigation : candidatNavigation;
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        const matchingMenu = menuItems.find((menu) =>
            menu.children?.some(({ path }) => (
                location.pathname === path ||
                (path !== "/" && location.pathname.startsWith(`${path.replace(/\/$/, "")}/`))
            ))
        );

        setOpenMenu(matchingMenu?.id ?? null);
        setIsMobileSidebarOpen(false);
    }, [location.pathname, menuItems]);


    useEffect(() => {
        if (!openMenu && !isMobileSidebarOpen) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpenMenu(null);
                setIsMobileSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [openMenu, isMobileSidebarOpen]);

    useEffect(() => {
        if (!isMobileSidebarOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isMobileSidebarOpen]);

    const toggleMenu = (id: string) => {
        setOpenMenu((currentMenu) => currentMenu === id ? null : id);
    };

    const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);

        try {
            await logout();
            toast.success("Logged out successfully.");
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "Could not reach the server to end your session.");
        } finally {
            setIsLoggingOut(false);
            navigate("/login", { replace: true });
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-gray-50 text-black">
            {isMobileSidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={closeMobileSidebar}
                    className="fixed inset-0 z-30 bg-black/45 md:hidden"
                />
            )}

            <aside
                aria-label={role === "ADMIN" ? "Admin sidebar" : role === "JURY" ? "Jury sidebar" : "Candidate sidebar"}
                className={`fixed inset-y-0 left-0 z-40 flex w-[min(260px,calc(100vw-1.5rem))] flex-col overflow-hidden border-r border-white/10 bg-black px-4 py-5 text-white shadow-xl transition-transform duration-200 ease-out md:w-65 md:shrink-0 md:translate-x-0 md:shadow-none ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex min-h-12 items-center justify-between gap-3 px-1">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-md bg-white px-2 py-1.5">
                            <img src={espritLogo} alt="Esprit" className="h-8 w-auto" />
                        </div>

                    </div>
                    <button
                        type="button"
                        aria-label="Close sidebar"
                        onClick={closeMobileSidebar}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red md:hidden"
                    >
                        <Icon icon="solar:close-circle-linear" className="size-5" aria-hidden="true" />
                    </button>
                </div>

                <nav aria-label={role === "ADMIN" ? "Admin navigation" : role === "JURY" ? "Jury navigation" : "Candidate navigation"} className="mt-8 border-t border-white/10 pt-5">
                    <ul className="flex flex-col gap-1.5">
                        {menuItems.map((item) => (
                            <SidebarItem
                                key={item.id}
                                item={item}
                                isOpen={openMenu === item.id}
                                onToggle={toggleMenu}
                                onNavigate={closeMobileSidebar}
                            />
                        ))}
                    </ul>
                </nav>

                <div className="mt-auto border-t border-white/10 pt-4">
                    <Button
                        type="button"
                        variant="ghost"
                        size="lg"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="h-11 w-full justify-start gap-3 rounded-md border border-white/10 bg-white/5 px-3 text-white/85 hover:border-red/40 hover:bg-red/15 hover:text-white focus-visible:ring-red"
                    >
                        {isLoggingOut
                            ? <LoaderCircle className="animate-spin" aria-hidden="true" />
                            : <LogOut aria-hidden="true" />}
                        <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                    </Button>
                </div>
            </aside>

            <main className="min-w-0 flex-1 bg-gray-50 md:ml-65">
                <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-gray-200 bg-white/95 px-4 text-black shadow-sm shadow-black/2 backdrop-blur sm:px-6 md:px-8">
                    <button
                        type="button"
                        aria-label="Open navigation"
                        aria-expanded={isMobileSidebarOpen}
                        onClick={() => setIsMobileSidebarOpen(true)}
                        className="inline-flex size-10 items-center justify-center rounded-lg text-black transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red md:hidden"
                    >
                        <Icon icon="solar:hamburger-menu-linear" className="size-5" aria-hidden="true" />
                    </button>
                    <h1 className="text-lg font-semibold">
                        {role === "ADMIN" ? "Admin Dashboard" : role === "JURY" ? "Jury Dashboard" : "Candidate Dashboard"}
                    </h1>
                </header>
                <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

