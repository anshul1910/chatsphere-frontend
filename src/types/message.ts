import type { PublicUser } from "./user";

export interface Message {
  id: string;
  roomId: string;
  sender: PublicUser;
  content: string;
  readBy: ReadReceipt[];
  createdAt: string;
}

export interface MessagesResponse {
  success: true;
  messages: Message[];
  hasMore: boolean;
}

export interface MessageResponse {
  success: true;
  message: Message;
}

export type MessageStatus = "sending" | "failed";

export interface ChatMessage extends Message {
  status?: MessageStatus;
  clientKey?: string;
}

export interface ReadReceipt {
  userId: string;
  readAt: string;
}
