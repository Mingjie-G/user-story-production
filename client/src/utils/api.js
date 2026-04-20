const API_BASE = '/api';

export async function generateUserStory({ inputText, sceneTag }) {
  const response = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ inputText, sceneTag }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    const error = data.error || {
      code: 'UNKNOWN_ERROR',
      message: '请求失败，请稍后重试',
      retryable: true,
    };
    throw error;
  }

  return data.data;
}
