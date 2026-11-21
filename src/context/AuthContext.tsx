// src/context/AuthContext.tsx
import React, { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { authService } from "../services/authService";

export type AuthUser = {
    id?: number;
    userId?: number;
    email?: string;
    role: string;
};

type AuthContextType = {
    user: AuthUser | null;
    setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
    isLoading: boolean;
    logout: () => Promise<void>;
};

export function normalizeAuthUser(value: unknown): AuthUser | null {
    if (!value || typeof value !== "object") return null;

    const user = value as Record<string, unknown>;
    const roleValue = user.role;
    const role = typeof roleValue === "string"
        ? roleValue
        : roleValue && typeof roleValue === "object" &&
            "name" in roleValue && typeof roleValue.name === "string"
            ? roleValue.name
            : null;

    if (!role) return null;

    return {
        id: typeof user.id === "number" ? user.id : undefined,
        userId: typeof user.userId === "number" ? user.userId : undefined,
        email: typeof user.email === "string" ? user.email : undefined,
        role,
    };
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    setUser: () => { },
    isLoading: true,
    logout: async () => { },
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            localStorage.removeItem("token");
            setUser(null);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const fetchUser = async () => {
            try {
                const data = await authService.getCurrentUser();
                if (isMounted) setUser(normalizeAuthUser(data.user ?? data));
            } catch {
                if (isMounted) setUser(null);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchUser();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, isLoading, logout }}>
            {children}
        </AuthContext.Provider>
    );
};