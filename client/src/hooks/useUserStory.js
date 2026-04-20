import { useState, useCallback } from 'react';
import { generateUserStory } from '../utils/api';

export function useUserStory() {
  const [state, setState] = useState({
    status: 'idle', // idle | loading | success | error
    result: null,
    error: null,
    latencyMs: null,
  });

  const generate = useCallback(async ({ inputText, sceneTag }) => {
    setState({ status: 'loading', result: null, error: null, latencyMs: null });

    try {
      const data = await generateUserStory({ inputText, sceneTag });
      setState({
        status: 'success',
        result: data,
        error: null,
        latencyMs: data.meta?.latencyMs || null,
      });
    } catch (err) {
      setState({
        status: 'error',
        result: null,
        error: {
          code: err.code || 'NETWORK_ERROR',
          message: err.message || '网络错误，请检查连接后重试',
          retryable: err.retryable !== false,
        },
        latencyMs: null,
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', result: null, error: null, latencyMs: null });
  }, []);

  return { ...state, generate, reset };
}
