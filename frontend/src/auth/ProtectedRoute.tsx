import { Navigate, Outlet, useLocation } from "react-router-dom";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import { useAuth } from "./useAuth";

export default function ProtectedRoute() {
    const { user, isLoading, sessionUnavailable, refreshUser } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <LoadingState message="Checking your session..." />;
    }

    if (sessionUnavailable) {
        return (
            <ErrorState
                message="We could not check your session."
                onRetry={() => void refreshUser()}
            />
        );
    }

    if (user === null) {
        return <Navigate replace state={{ from: location }} to="/login" />;
    }

    return <Outlet />;
}
