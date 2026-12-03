import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type PropsWithChildren,
} from "react";
import { getCurrentUser, logout as logoutUser } from "../api/auth";
import { ApiRequestError } from "../api/client";
import { AuthContext } from "./AuthContext";
import type { User } from "../types/auth";

export function AuthProvider({ children }: PropsWithChildren) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [sessionUnavailable, setSessionUnavailable] = useState(false);
    const revision = useRef(0);

    const acceptLogin = useCallback((authenticatedUser: User) => {
        revision.current++;
        setUser(authenticatedUser);
        setSessionUnavailable(false);
        setIsLoading(false);
    }, []);

    const refreshUser = useCallback(async () => {
        const current = ++revision.current;
        setIsLoading(true);
        try {
            const authenticatedUser = await getCurrentUser();
            if (current !== revision.current) return;
            setUser(authenticatedUser);
            setSessionUnavailable(false);
        } catch (error) {
            if (current !== revision.current) return;
            if (error instanceof ApiRequestError && error.status === 401) {
                setUser(null);
                setSessionUnavailable(false);
            } else {
                setSessionUnavailable(true);
            }
        } finally {
            if (current === revision.current) setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const logout = useCallback(async () => {
        await logoutUser();
        revision.current++;
        setUser(null);
        setSessionUnavailable(false);
        setIsLoading(false);
    }, []);

    const value = useMemo(
        () => ({
            user,
            isLoading,
            sessionUnavailable,
            acceptLogin,
            logout,
            refreshUser,
        }),
        [user, isLoading, sessionUnavailable, acceptLogin, logout, refreshUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
