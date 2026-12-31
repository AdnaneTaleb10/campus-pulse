
import { useMemo, useState } from "react";
import {
    NavLink,
    Outlet,
    useLocation,
    Navigate,
} from "react-router-dom";

import {
    LayoutDashboard,
    Building2,
    Users,
    CalendarDays,
    GraduationCap,
    ClipboardList,
    History,
    LogOut,
    Menu,
    X,
    ChevronRight,
    ChevronDown,
} from "lucide-react";

import { initialDepartments } from "../../data/departmentsData";
import { initialMembers } from "../../data/ membersData";
import { useLocalData } from "../../data/localStore";
import { initialUsers, ROLE_ID } from "../../data/usersData";
import NotificationPopover from "../../components/admin/notifications/NotificationPopover";

export type AdminUser = {
    id: number;
    username: string;
    role: "Club Leader" | "HR" | "Department Manager";
    departmentId: number | null;
    memberId: number | null;
};

type NavigationItem = {
    label: string;
    path: string;
    icon: typeof LayoutDashboard;
    roles: AdminUser["role"][];
};

const DEMO_USER: AdminUser = {
    id: 1,
    username: "Admin",
    role: "Club Leader",
    departmentId: 2,
    memberId: null,
};

const ROLES: AdminUser["role"][] = [
    "Club Leader",
    "HR",
    "Department Manager",
];

const navigationGroups: {
    title: string;
    items: NavigationItem[];
}[] = [
    {
        title: "Overview",
        items: [
            {
                label: "Dashboard",
                path: "/admin/dashboard",
                icon: LayoutDashboard,
                roles: ["Club Leader", "HR", "Department Manager"],
            },
        ],
    },
    {
        title: "Organization",
        items: [
            {
                label: "Departments",
                path: "/admin/departments",
                icon: Building2,
                roles: ["Club Leader", "HR", "Department Manager"],
            },
            {
                label: "Members",
                path: "/admin/members",
                icon: Users,
                roles: ["Club Leader", "HR", "Department Manager"],
            },
        ],
    },
    {
        title: "Activities",
        items: [
            {
                label: "Events",
                path: "/admin/events",
                icon: CalendarDays,
                roles: ["Club Leader", "Department Manager"],
            },
        ],
    },
    {
        title: "Management",
        items: [
            {
                label: "Applications",
                path: "/admin/applications",
                icon: ClipboardList,
                roles: ["HR"],
            },
            {
                label: "Activity Logs",
                path: "/admin/activity-logs",
                icon: History,
                roles: ["Club Leader", "HR", "Department Manager"],
            },
        ],
    },
];

export default function AdminLayout() {
    const [departments] = useLocalData("departments", initialDepartments);
    const [members] = useLocalData("members", initialMembers);
    const [users] = useLocalData("users", initialUsers);

    const [userRole, setUserRole] = useState<AdminUser["role"]>(() => {
        const savedRole = localStorage.getItem("campuspulse-demo-role");

        if (ROLES.includes(savedRole as AdminUser["role"])) {
            return savedRole as AdminUser["role"];
        }

        return DEMO_USER.role;
    });

    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Departments main menu
    const [departmentsExpanded, setDepartmentsExpanded] = useState(() =>
        location.pathname.startsWith("/admin/departments")
    );

    // Each department has its own expanded state
    const [expandedDepartmentIds, setExpandedDepartmentIds] = useState<number[]>(
        () => {
            const match = location.pathname.match(
                /^\/admin\/departments\/(\d+)\/events$/
            );

            return match ? [Number(match[1])] : [];
        }
    );

    const toggleDepartment = (departmentId: number) => {
        setExpandedDepartmentIds((previous) =>
            previous.includes(departmentId)
                ? previous.filter((id) => id !== departmentId)
                : [...previous, departmentId]
        );
    };

    const selectedManager =
        userRole === "Department Manager"
            ? users.find(
                (account) =>
                    account.isActive &&
                    account.roleId === ROLE_ID.departmentManager &&
                    members.some(
                        (member) => member.id === account.memberId
                    )
            )
            : undefined;

    const user: AdminUser = {
        ...DEMO_USER,
        role: userRole,
        id: selectedManager?.id ?? (userRole === "HR" ? 2 : 1),
        username:
            selectedManager?.username ??
            (userRole === "HR" ? "hr" : DEMO_USER.username),
        departmentId:
            selectedManager?.departmentId ??
            (userRole === "Department Manager" ? null : null),
        memberId: selectedManager?.memberId ?? null,
    };

    // Navigation autorisée selon le rôle
    const visibleNavigationGroups = useMemo(() => {
        return navigationGroups
            .map((group) => ({
                ...group,
                items: group.items.filter((item) =>
                    item.roles.includes(user.role)
                ),
            }))
            .filter((group) => group.items.length > 0);
    }, [user.role]);

    const allowedItems = visibleNavigationGroups.flatMap(
        (group) => group.items
    );

    // Department currently being viewed
    const departmentEventsMatch = location.pathname.match(
        /^\/admin\/departments\/(\d+)\/events$/
    );

    const departmentEventsId = departmentEventsMatch
        ? Number(departmentEventsMatch[1])
        : null;

    const isDepartmentEventsPage = departmentEventsId !== null;

    const selectedDepartment = departments.find(
        (department) =>
            location.pathname === `/admin/departments/${department.id}` ||
            (isDepartmentEventsPage && department.id === departmentEventsId)
    );

    const currentPage = allowedItems.find(
        (item) => item.path === location.pathname
    );

    const pageTitle = selectedDepartment
        ? isDepartmentEventsPage
            ? `${selectedDepartment.name} Events`
            : selectedDepartment.name
        : currentPage?.label ?? "Administration";

    const isDepartmentDetailsPage =
        /^\/admin\/departments\/\d+$/.test(location.pathname);

    // Club Leader can view every department. Department Manager can view only their own.
    // HR cannot access Department Events.
    const canAccessDepartmentEvents =
        isDepartmentEventsPage &&
        selectedDepartment !== undefined &&
        (
            user.role === "Club Leader" ||
            (
                user.role === "Department Manager" &&
                user.departmentId === departmentEventsId
            )
        );

    const isPageAllowed =
        allowedItems.some((item) => item.path === location.pathname) ||
        (
            isDepartmentDetailsPage &&
            allowedItems.some((item) => item.path === "/admin/departments")
        ) ||
        canAccessDepartmentEvents;

    if (!isPageAllowed) {
        return (
            <Navigate
                to={allowedItems[0]?.path ?? "/"}
                replace
            />
        );
    }

    // Le Department Manager voit uniquement son département
    const visibleDepartments = departments.filter(
        (department) =>
            user.role !== "Department Manager" ||
            department.id === user.departmentId
    );

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Overlay mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
                    sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                } lg:translate-x-0`}
            >

                {/* Logo */}
                <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                            <GraduationCap size={25} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                CampusPulse
                            </h1>

                            <p className="text-xs text-slate-500">
                                Administration
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="text-slate-500 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-6">
                    {visibleNavigationGroups.map((group) => (
                        <div
                            key={group.title}
                            className="mb-7"
                        >
                            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                                {group.title}
                            </p>

                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;

                                    const isDepartmentsItem =
                                        item.path === "/admin/departments";

                                    const isDepartmentRoute =
                                        location.pathname.startsWith(
                                            "/admin/departments"
                                        );

                                    // Menu déroulant Departments
                                    if (isDepartmentsItem) {
                                        return (
                                            <div key={item.path}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDepartmentsExpanded(
                                                            (previous) => !previous
                                                        )
                                                    }
                                                    className={`group flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                                                        isDepartmentRoute
                                                            ? "bg-indigo-50 text-indigo-700"
                                                            : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
                                                    }`}
                                                >
                                                    <span className="flex items-center gap-3">
                                                        <Icon
                                                            size={19}
                                                            className={
                                                                isDepartmentRoute
                                                                    ? "text-indigo-600"
                                                                    : "text-slate-400 group-hover:text-indigo-600"
                                                            }
                                                        />

                                                        {item.label}
                                                    </span>

                                                    <ChevronDown
                                                        size={17}
                                                        className={`transition-transform ${
                                                            departmentsExpanded
                                                                ? "rotate-180"
                                                                : ""
                                                        }`}
                                                    />
                                                </button>

                                                {departmentsExpanded && (
                                                    <div className="ml-5 mt-2 space-y-1 border-l-2 border-indigo-100 pl-3">

                                                        <NavLink
                                                            to="/admin/departments"
                                                            end
                                                            onClick={() =>
                                                                setSidebarOpen(false)
                                                            }
                                                            className={({ isActive }) =>
                                                                `block rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                                                    isActive
                                                                        ? "bg-indigo-50 text-indigo-700"
                                                                        : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                                                                }`
                                                            }
                                                        >
                                                            All Departments
                                                        </NavLink>

                                                        {visibleDepartments.map((department) => {
                                                            const departmentDetailsPath = `/admin/departments/${department.id}`;
                                                            const departmentEventsPath = `${departmentDetailsPath}/events`;

                                                            const isDepartmentDetailsActive =
                                                                location.pathname === departmentDetailsPath;

                                                            const isDepartmentEventsActive =
                                                                location.pathname === departmentEventsPath;

                                                            const isExpanded =
                                                                expandedDepartmentIds.includes(department.id);

                                                            return (
                                                                <div
                                                                    key={department.id}
                                                                    className="space-y-1"
                                                                >
                                                                    {/* Department name + independent arrow */}
                                                                    <div
                                                                        className={`flex items-center justify-between rounded-lg transition ${
                                                                            isDepartmentDetailsActive || isDepartmentEventsActive
                                                                                ? "bg-indigo-50"
                                                                                : "hover:bg-slate-50"
                                                                        }`}
                                                                    >
                                                                        <NavLink
                                                                            to={departmentDetailsPath}
                                                                            onClick={() =>
                                                                                setSidebarOpen(false)
                                                                            }
                                                                            className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                                                                isDepartmentDetailsActive
                                                                                    ? "text-indigo-700"
                                                                                    : "text-slate-600 hover:text-indigo-600"
                                                                            }`}
                                                                        >
                                                                            <Building2 size={14} />

                                                                            <span className="truncate">
                                                                                {department.name}
                                                                            </span>
                                                                        </NavLink>

                                                                        {user.role !== "HR" && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    toggleDepartment(department.id)
                                                                                }
                                                                                aria-label={
                                                                                    isExpanded
                                                                                        ? `Hide ${department.name} submenu`
                                                                                        : `Show ${department.name} submenu`
                                                                                }
                                                                                aria-expanded={isExpanded}
                                                                                className="mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-indigo-100 hover:text-indigo-600"
                                                                            >
                                                                                <ChevronDown
                                                                                    size={15}
                                                                                    className={`transition-transform duration-200 ${
                                                                                        isExpanded
                                                                                            ? "rotate-180"
                                                                                            : ""
                                                                                    }`}
                                                                                />
                                                                            </button>
                                                                        )}
                                                                    </div>

                                                                    {/* Department Events submenu */}
                                                                    {user.role !== "HR" && isExpanded && (
                                                                        <div className="ml-5 border-l-2 border-indigo-100 pl-3">
                                                                            <NavLink
                                                                                to={departmentEventsPath}
                                                                                onClick={() =>
                                                                                    setSidebarOpen(false)
                                                                                }
                                                                                className={() =>
                                                                                    `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                                                                                        isDepartmentEventsActive
                                                                                            ? "bg-indigo-50 text-indigo-700"
                                                                                            : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                                                                                    }`
                                                                                }
                                                                            >
                                                                                <CalendarDays size={13} />
                                                                                <span>Department Events</span>
                                                                            </NavLink>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }

                                    // Autres éléments de navigation
                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            onClick={() => setSidebarOpen(false)}
                                            className={({ isActive }) =>
                                                `group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                                                    isActive
                                                        ? "bg-indigo-50 text-indigo-700"
                                                        : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
                                                }`
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <span className="flex items-center gap-3">
                                                        <Icon
                                                            size={19}
                                                            className={
                                                                isActive
                                                                    ? "text-indigo-600"
                                                                    : "text-slate-400 group-hover:text-indigo-600"
                                                            }
                                                        />

                                                        {item.label}
                                                    </span>

                                                    {isActive && (
                                                        <ChevronRight
                                                            size={16}
                                                            className="text-indigo-600"
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </NavLink>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Bas de la sidebar */}
                <div className="mt-auto border-t border-slate-100 p-5">
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                                {user.username}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                                {user.role}
                            </p>
                        </div>

                        <button
                            onClick={() => window.location.assign("/")}
                            title="Back to public site"
                            className="text-slate-400 hover:text-red-500"
                        >
                            <LogOut size={19} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="lg:pl-72">

                {/* Header */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="text-slate-600 lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={24} />
                        </button>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {pageTitle}
                            </h2>

                            <p className="hidden text-xs text-slate-500 sm:block">
                                Manage your campus activities
                            </p>
                        </div>
                    </div>

                    {/* Notifications and role selector */}
                    <div className="flex items-center gap-3">

                        <NotificationPopover />

                        <span className="hidden text-xs font-medium text-slate-500 sm:block">
                            Test role:
                        </span>

                        <select
                            value={user.role}
                            onChange={(e) => {
                                const role = e.target.value as AdminUser["role"];

                                setUserRole(role);

                                localStorage.setItem(
                                    "campuspulse-demo-role",
                                    role
                                );
                            }}
                            className="rounded-xl border border-slate-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 outline-none focus:border-indigo-400"
                        >
                            {ROLES.map((role) => (
                                <option key={role} value={role}>
                                    {role}
                                </option>
                            ))}
                        </select>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-5 sm:p-8">
                    <Outlet context={user} />
                </main>
            </div>
        </div>
    );
}
