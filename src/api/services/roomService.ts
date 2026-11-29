import { apiService } from "../core/apiService";
import { API_ENDPOINTS } from "../core/endpoints";
import type {
  CreateGroupPayload,
  RoomResponse,
  RoomsResponse,
} from "../../types/room";

export const roomService = {
  listRooms(signal?: AbortSignal): Promise<RoomsResponse> {
    return apiService.get<RoomsResponse>(API_ENDPOINTS.ROOMS.LIST, { signal });
  },

  getRoom(id: string): Promise<RoomResponse> {
    return apiService.get<RoomResponse>(API_ENDPOINTS.ROOMS.BY_ID(id));
  },

  openDm(userId: string): Promise<RoomResponse> {
    return apiService.post<RoomResponse, { userId: string }>(
      API_ENDPOINTS.ROOMS.DM,
      { userId },
    );
  },

  createGroup(payload: CreateGroupPayload): Promise<RoomResponse> {
    return apiService.post<RoomResponse, CreateGroupPayload>(
      API_ENDPOINTS.ROOMS.GROUP,
      payload,
    );
  },
};
