import { apiService } from "../core/apiService";
import { API_ENDPOINTS } from "../core/endpoints";
import type { MessageResponse, MessagesResponse } from "../../types/message";

export const messageService = {
  listMessages(
    roomId: string,
    options: { before?: string; limit?: number } = {},
    signal?: AbortSignal,
  ): Promise<MessagesResponse> {
    return apiService.get<MessagesResponse>(
      API_ENDPOINTS.MESSAGES.BY_ROOM(roomId),
      { params: options, signal },
    );
  },

  sendMessage(roomId: string, content: string): Promise<MessageResponse> {
    return apiService.post<MessageResponse, { content: string }>(
      API_ENDPOINTS.MESSAGES.BY_ROOM(roomId),
      { content },
    );
  },

  markRead(roomId: string): Promise<{ success: true }> {
    return apiService.post<{ success: true }>(
      API_ENDPOINTS.MESSAGES.READ(roomId),
    );
  },
};
