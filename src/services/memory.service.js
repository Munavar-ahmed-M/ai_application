const conversations = new Map();

export function getHistory(sessionId) {
  return conversations.get(sessionId) || [];
}

export function addMessage(sessionId, role, content) {
  const history = getHistory(sessionId);

  history.push({
    role,
    content,
  });

  conversations.set(sessionId, history);
}

export function clearHistory(sessionId) {
  conversations.delete(sessionId);
}
