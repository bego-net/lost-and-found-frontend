import api from "./axios";

/**
 * Send a user message to the AI chatbot backend.
 */
export async function sendChatMessage({ message, conversationId = null }) {
  const response = await api.post("/chatbot/message", {
    message,
    conversationId,
  });
  return response.data;
}

/**
 * List the authenticated user's chatbot conversations.
 */
export async function listConversations({ page = 1, limit = 20, status = "active" } = {}) {
  const response = await api.get("/chatbot/conversations", {
    params: { page, limit, status },
  });
  return response.data;
}

/**
 * Retrieve full message history for a specific conversation.
 */
export async function getConversation(id) {
  const response = await api.get(`/chatbot/conversations/${id}`);
  return response.data;
}

/**
 * Archive (soft-delete) a conversation.
 */
export async function archiveConversation(id) {
  const response = await api.delete(`/chatbot/conversations/${id}`);
  return response.data;
}

/**
 * Map Axios / HTTP errors to clear, user-friendly messages without exposing raw server internals.
 */
export function mapChatbotError(error) {
  if (!error) {
    return "Something went wrong. Please try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Please check your connection and try again.";
  }

  const { status, data } = error.response;

  switch (status) {
    case 400:
      return data?.message || "Please check your message and try again.";
    case 401:
      return "Your session has expired. Please sign in again to continue.";
    case 403:
      return "You do not have permission to access this conversation.";
    case 429:
      return data?.message || "You're sending messages too quickly. Please wait a moment and try again.";
    case 503:
      return "The AI assistant is currently unavailable due to missing server configuration.";
    case 504:
      return "The AI assistant took too long to respond. Please try again.";
    default:
      if (status >= 500) {
        return "The AI assistant is temporarily unavailable. Please try again shortly.";
      }
      return data?.message || "Unable to process your request right now.";
  }
}
