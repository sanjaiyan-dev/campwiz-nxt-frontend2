import type { Session } from "../types/session";
import sessionContext from "../contexts/SessionContext";
import { Navigate, useLocation } from "react-router-dom";
import { fetchAPIFromBackendSingleWithErrorHandling } from "@/api";
import { useQuery } from "@tanstack/react-query";
const SessionLoading = () => {
  return <div>Loading who are you...</div>;
};
const SessionError = ({ error }: { error: Error }) => {
  return <div>Error loading session: {error.message}</div>;
};

const fetchSession = async (): Promise<Session> => {

  const response =
    await fetchAPIFromBackendSingleWithErrorHandling<Session>("/user/me");
    console.log("Session response:", response);
    console.log("Test");
  if ("detail" in response) {
    throw new Error(response.detail);
  }
  console.log("Fetched session:", response.data);

  return response.data;
};

const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const location= useLocation();
  const query = useQuery({ queryKey: ["user", "me"], queryFn: fetchSession });
  if (!query.data && !query.isLoading) {
    let path = encodeURIComponent(
      location.pathname + location.search
    );
    if (location.pathname.startsWith("/user/login")) {
      path = "/";
    }
    return <Navigate to={`/user/login?next=${path}`} replace />;
  }
  if (query.isLoading) {
    return <SessionLoading />;
  }
  if (query.isError) {
    return <SessionError error={query.error} />;
  }
  return (
    <sessionContext.Provider value={query.data ?? null}>
      {children}
    </sessionContext.Provider>
  );
};
export default SessionProvider;
