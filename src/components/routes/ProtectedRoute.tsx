import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { FullScreenLoader } from "../common/FullScreenLoader";
import { RoomsProvider } from "../../context/rooms";
import { SocketProvider } from "../../context/socket";
import { PresenceProvider } from "../../context/presence";

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullScreenLoader />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <SocketProvider>
      <PresenceProvider>
        <RoomsProvider>
          <Outlet />
        </RoomsProvider>
      </PresenceProvider>
    </SocketProvider>
  );
}
