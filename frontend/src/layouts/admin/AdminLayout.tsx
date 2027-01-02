import { Suspense, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  History,
  LogOut,
  KeyRound,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

import logo from "../../assets/images/icon.png";
import { useAuth } from "../../context/auth";
import type { AdminUser } from "../../context/auth";
import { api, errorMessage, useApi } from "../../api/client";
import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";
import Avatar from "../../components/admin/shared/Avatar";
import ChangePasswordDialog from "../../components/admin/shared/ChangePasswordDialog";
import type { Department } from "../../types/api";
import NotificationPopover from "../../components/admin/notifications/NotificationPopover";

type NavigationItem = {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  roles: AdminUser["role"][];
};

const DEPARTMENTS = "/admin/departments";

const navigationGroups: {
  title?: string;
  items: NavigationItem[];
}[] = [
  {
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
    title: "The club",
    items: [
      {
        label: "Members",
        path: "/admin/members",
        icon: Users,
        roles: ["Club Leader", "HR", "Department Manager"],
      },
      {
        label: "Events",
        path: "/admin/events",
        icon: CalendarDays,
        roles: ["Club Leader", "Department Manager"],
      },
      {
        label: "Departments",
        path: DEPARTMENTS,
        icon: Building2,
        roles: ["Club Leader", "HR", "Department Manager"],
      },
    ],
  },
  {
    title: "Follow-up",
    items: [
      {
        label: "Applications",
        path: "/admin/applications",
        icon: ClipboardList,
        roles: ["HR"],
      },
      {
        label: "Activity logs",
        path: "/admin/activity-logs",
        icon: History,
        roles: ["Club Leader", "HR", "Department Manager"],
      },
    ],
  },
];

const itemClass = (isActive: boolean) =>
  `flex flex-1 items-center gap-3 rounded-lg px-3 py-2.5 short:py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-accent ${
    isActive
      ? "bg-white/15 text-white [&>svg]:text-accent"
      : "text-indigo-200 hover:bg-white/10 hover:text-white"
  }`;

const subItemClass = (isActive: boolean) =>
  `min-w-0 flex-1 truncate rounded-lg px-3 py-1.5 short:py-1 text-sm transition focus-visible:outline-2 focus-visible:outline-accent ${
    isActive
      ? "font-semibold text-accent"
      : "text-indigo-200 hover:bg-white/10 hover:text-white"
  }`;

const sidebarButton =
  "rounded-lg p-2.5 text-indigo-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-accent";

export default function AdminLayout() {
  const { user, loading, error, retry, setUser } = useAuth();
  const showToast = useToast();

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { data: departments = [] } = useApi<Department[]>(
    user ? "/admin/departments" : null,
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [departmentsExpanded, setDepartmentsExpanded] = useState(() =>
    pathname.startsWith(DEPARTMENTS),
  );

  async function handleLogout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (err) {
      showToast("error", `Logout failed. ${errorMessage(err)}`);
      return;
    }

    setUser(null);
    navigate("/admin/login", { replace: true });
  }

  if (loading || error) {
    return <LoadState error={error} onRetry={retry} />;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(user.role)),
    }))
    .filter((group) => group.items.length > 0);

  const allowedItems = visibleGroups.flatMap((group) => group.items);
  const currentItem = allowedItems.find((item) => item.path === pathname);

  // /admin/departments/:id, optionally followed by /events
  const departmentMatch = pathname.match(
    /^\/admin\/departments\/(\d+)(\/events)?$/,
  );
  const departmentId = departmentMatch ? Number(departmentMatch[1]) : null;
  const isDepartmentEvents = Boolean(departmentMatch?.[2]);

  const canAccessDepartment =
    departmentId !== null &&
    (user.role === "Club Leader" ||
      (user.role === "HR" && !isDepartmentEvents) ||
      (user.role === "Department Manager" &&
        user.departmentId === departmentId));

  if (!currentItem && !canAccessDepartment) {
    return <Navigate to={allowedItems[0]?.path ?? "/"} replace />;
  }

  const visibleDepartments = departments.filter(
    (department) =>
      user.role !== "Department Manager" || department.id === user.departmentId,
  );

  const departmentName = departments.find(
    (department) => department.id === departmentId,
  )?.name;

  // The last one is the current page.
  const breadcrumbs = currentItem
    ? [{ label: currentItem.label, path: currentItem.path }]
    : [
        { label: "Departments", path: DEPARTMENTS },
        {
          label: departmentName ?? "Department",
          path: `${DEPARTMENTS}/${departmentId}`,
        },
        ...(isDepartmentEvents ? [{ label: "Events", path: pathname }] : []),
      ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-indigo-50/60 font-sans text-slate-900 antialiased">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Off screen on phones it is also hidden from the keyboard. */}
      <aside
        onKeyDown={(event) => {
          if (event.key === "Escape") closeSidebar();
        }}
        className={`blueprint fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-dark text-white transition-[translate,visibility] duration-300 motion-reduce:transition-none lg:visible lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/15 px-5">
          <Link
            to="/admin/dashboard"
            onClick={closeSidebar}
            className="flex items-center gap-2"
          >
            <img src={logo} alt="" className="h-9 w-10 object-contain" />
            <span className="font-display text-xl font-bold">CampusPulse</span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className={`-mr-2 lg:hidden ${sidebarButton}`}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Fits common screen heights; still scrolls, without a bar, if not. */}
        <nav
          aria-label="Administration"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 short:py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {visibleGroups.map((group, index) => (
            <div key={group.title ?? index} className="mb-4 short:mb-1.5">
              {group.title && (
                <p className="mb-1 px-3 text-xs text-indigo-300">
                  {group.title}
                </p>
              )}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isDepartments = item.path === DEPARTMENTS;

                  return (
                    <li key={item.path}>
                      <div className="flex items-center gap-1">
                        <NavLink
                          to={item.path}
                          onClick={() => {
                            closeSidebar();
                            if (isDepartments) setDepartmentsExpanded(true);
                          }}
                          className={({ isActive }) => itemClass(isActive)}
                        >
                          <Icon size={19} className="shrink-0" />
                          {item.label}
                        </NavLink>

                        {isDepartments && visibleDepartments.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDepartmentsExpanded((current) => !current)
                            }
                            aria-expanded={departmentsExpanded}
                            aria-label={
                              departmentsExpanded
                                ? "Hide the list of departments"
                                : "Show the list of departments"
                            }
                            className={sidebarButton}
                          >
                            <ChevronDown
                              size={17}
                              className={`transition-transform ${departmentsExpanded ? "rotate-180" : ""}`}
                            />
                          </button>
                        )}
                      </div>

                      {isDepartments && departmentsExpanded && (
                        <ul className="ml-5 mt-1 border-l border-white/15 pl-2">
                          {visibleDepartments.map(({ id, name }) => (
                            <li key={id} className="flex items-center gap-1">
                              <NavLink
                                to={`${DEPARTMENTS}/${id}`}
                                end
                                onClick={closeSidebar}
                                title={name}
                                className={({ isActive }) =>
                                  subItemClass(isActive)
                                }
                              >
                                {name}
                              </NavLink>

                              {user.role !== "HR" && (
                                <NavLink
                                  to={`${DEPARTMENTS}/${id}/events`}
                                  onClick={closeSidebar}
                                  title={`${name} events`}
                                  aria-label={`${name} events`}
                                  className={({ isActive }) =>
                                    `rounded-lg p-2 short:p-1.5 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-accent ${isActive ? "text-accent" : "text-indigo-300"}`
                                  }
                                >
                                  <CalendarDays size={15} />
                                </NavLink>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 border-t border-white/15 p-3 short:py-2">
          <Avatar name={user.username} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold" title={user.username}>
              {user.username}
            </p>
            <p className="truncate text-xs text-indigo-200">{user.role}</p>
          </div>

          <div className="flex shrink-0">
            <button
              type="button"
              onClick={() => {
                closeSidebar();
                setChangingPassword(true);
              }}
              title="Change password"
              aria-label="Change password"
              className={sidebarButton}
            >
              <KeyRound size={18} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className={sidebarButton}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {changingPassword && (
        <ChangePasswordDialog onClose={() => setChangingPassword(false)} />
      )}

      <div className="lg:pl-68">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-expanded={sidebarOpen}
                className="-ml-2 rounded-lg p-2 text-slate-600 hover:text-primary lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>

              <nav aria-label="Breadcrumb" className="min-w-0">
                <ol className="flex min-w-0 items-center gap-2 text-sm">
                  {breadcrumbs.map(({ label, path }, index) =>
                    index === breadcrumbs.length - 1 ? (
                      <li
                        key={path}
                        aria-current="page"
                        className="truncate font-semibold text-dark"
                      >
                        {label}
                      </li>
                    ) : (
                      // On phones only the current page is named.
                      <li
                        key={path}
                        className="hidden min-w-0 shrink-0 items-center gap-2 text-slate-500 sm:flex"
                      >
                        <Link to={path} className="hover:text-primary">
                          {label}
                        </Link>
                        <span aria-hidden="true">/</span>
                      </li>
                    ),
                  )}
                </ol>
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <Link
                to="/"
                className="hidden items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary sm:flex"
              >
                View website
                <ExternalLink size={15} />
              </Link>
              <NotificationPopover />
            </div>
          </div>
        </header>

        <main>
          <Suspense fallback={<LoadState error="" onRetry={retry} />}>
            <Outlet context={user} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
