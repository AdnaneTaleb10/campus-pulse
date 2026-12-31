import type { ActivityLog } from "./activityLogsData";
import { initialActivityLogs } from "./activityLogsData";
import { useEffect, useState } from "react";
import { initialMembers, type Member } from "./ membersData";
import { initialUsers, ROLE_ID } from "./usersData";

const PREFIX = "campuspulse.demo.";

export function readLocal<T>(key: string, fallback: T): T {
    try {
        let value = localStorage.getItem(PREFIX + key);
        if (!value && key === "departments") value = localStorage.getItem("campuspulse-demo-departments");
        if (!value && key === "notifications") value = localStorage.getItem("campuspulse-admin-notifications");
        if (!value) return fallback;
        const parsed = JSON.parse(value) as T;
        if (key === "members" && Array.isArray(parsed)) {
            const normalized = (parsed as Array<Member & { role?: string }>).map((row) => {
                const member = { ...row };
                delete member.role;
                return member;
            });
            localStorage.setItem(PREFIX + key, JSON.stringify(normalized));
            return normalized as T;
        }
        if (key === "departments" && Array.isArray(parsed)) {
            if (!localStorage.getItem(PREFIX + "users") && parsed.some((department) => typeof department === "object" && department !== null && "managerId" in department)) {
                const managers = parsed as Array<{ id: number; managerId?: number | null }>;
                const members = readLocal<Member[]>("members", initialMembers);
                const migratedUsers = initialUsers.map((account) => account.roleId === ROLE_ID.departmentManager ? { ...account, isActive: false } : account);
                let nextUserId = Math.max(0, ...migratedUsers.map((account) => account.id)) + 1;
                for (const department of managers) {
                    if (department.managerId == null) continue;
                    const member = members.find((row) => row.id === department.managerId);
                    if (!member) continue;
                    const seeded = migratedUsers.find((account) => account.memberId === member.id && account.roleId === ROLE_ID.departmentManager);
                    if (seeded) {
                        seeded.isActive = true;
                        seeded.departmentId = department.id;
                    } else {
                        migratedUsers.push({ id: nextUserId++, username: member.email.split("@")[0], passwordHash: "demo-only", roleId: ROLE_ID.departmentManager, memberId: member.id, departmentId: department.id, isActive: true, createdAt: new Date().toISOString() });
                    }
                }
                localStorage.setItem(PREFIX + "users", JSON.stringify(migratedUsers));
            }
            const normalized = (parsed as Array<Record<string, unknown>>).map((row) => {
                const department = { ...row };
                delete department.managerId;
                return department;
            });
            localStorage.setItem(PREFIX + key, JSON.stringify(normalized));
            return normalized as T;
        }
        if (key === "events" && Array.isArray(parsed)) {
            const normalized = (parsed as Array<Record<string, unknown> & { isPublished?: boolean }>).map(({ isPublished, ...event }) => ({
                ...event,
                ...(isPublished === false ? { status: "cancelled" } : {}),
            }));
            localStorage.setItem(PREFIX + key, JSON.stringify(normalized));
            return normalized as T;
        }
        if (key === "departments" || key === "notifications") localStorage.setItem(PREFIX + key, JSON.stringify(parsed));
        return parsed;
    } catch {
        return fallback;
    }
}

export function writeLocal<T>(key: string, value: T) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("campuspulse:data-changed", { detail: key }));
}

export function appendActivity(log: Omit<ActivityLog, "id" | "createdAt">) {
    const logs = readLocal<ActivityLog[]>("activity", initialActivityLogs);
    const id = Math.max(0, ...logs.map((item) => item.id)) + 1;
    writeLocal("activity", [{ ...log, id, createdAt: new Date().toISOString() }, ...logs]);
}

export function useLocalData<T>(key: string, fallback: T): [T, (next: T | ((current: T) => T)) => void] {
    // Kept in a hook so page state stays reactive while localStorage remains the source of truth.
    const [value, setValue] = useState<T>(() => readLocal(key, fallback));
    useEffect(() => {
        const refresh = (event: Event) => {
            if ((event as CustomEvent).detail === key) setValue(readLocal(key, fallback));
        };
        window.addEventListener("campuspulse:data-changed", refresh);
        const refreshStorage = () => setValue(readLocal(key, fallback));
        window.addEventListener("storage", refreshStorage);
        return () => {
            window.removeEventListener("campuspulse:data-changed", refresh);
            window.removeEventListener("storage", refreshStorage);
        };
    }, [key, fallback]);
    const update = (next: T | ((current: T) => T)) => {
        const resolved = typeof next === "function" ? (next as (current: T) => T)(value) : next;
        writeLocal(key, resolved);
        setValue(resolved);
    };
    return [value, update];
}
