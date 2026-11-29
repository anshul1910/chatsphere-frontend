import { createContext } from "react";
import type { AppSocket } from "../../api/core/socket";

export const SocketContext = createContext<AppSocket | null>(null);
