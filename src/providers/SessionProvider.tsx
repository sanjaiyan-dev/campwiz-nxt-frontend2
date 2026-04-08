import { fetchAPIFromBackendSingleWithErrorHandling } from "@/api";
import { useQuery } from '@tanstack/react-query';
import { Navigate } from "react-router-dom";
import sessionContext from "../contexts/SessionContext";
import type { Session } from "../types/session";

const SessionLoading = () => {
    return <div>Loading who are you...</div>;
}
const SessionError = ({ error }: { error: Error }) => {
    return <div>Error loading session: {error.message}</div>;
}
const fetchSession = async () => {
    try {
        const response = await fetchAPIFromBackendSingleWithErrorHandling<Session>('/user/me');
        if ('detail' in response) {
            throw new Error(response.detail);
        }
        return response.data
    } catch (error) {
        console.error("Failed to fetch session:", error);
        throw new Error(error as string)
    }
};
const SessionProvider = ({ children }: { children: React.ReactNode }) => {
    const {
        data: session,
        isLoading: isSessionLoading,
        isError: isSessionError,
        error: sessionError
    } = useQuery({
        queryKey: ['user', 'me'],
        queryFn: fetchSession,
    })
    if (!session && !isSessionError) {
        let path = encodeURIComponent(window.location.pathname + window.location.search);
        if (window.location.pathname.startsWith('/user/login')) {
            path = '/';
        }
        return <Navigate to={`/user/login?next=${path}`} replace />;
    }
    if (isSessionLoading) {
        return <SessionLoading />;
    }
    if (isSessionError) {
        return <SessionError error={sessionError} />;
    }
    return (
        <sessionContext.Provider value={session}>
            {children}
        </sessionContext.Provider>
    )
}
export default SessionProvider;