import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for handling async operations with loading, error, and data states.
 * Provides automatic cleanup on unmount and request cancellation.
 *
 * @param {Function} asyncFn - The async function to execute
 * @param {Object} options - Configuration options
 * @param {boolean} options.immediate - Whether to execute immediately on mount
 * @param {Function} options.onSuccess - Callback on successful execution
 * @param {Function} options.onError - Callback on error
 */
export function useAsync(asyncFn, options = {}) {
  const { immediate = false, onSuccess, onError } = options;

  const [state, setState] = useState({
    data: null,
    loading: immediate,
    error: null,
  });

  const mountedRef = useRef(true);
  const asyncFnRef = useRef(asyncFn);

  // Keep asyncFn ref updated
  useEffect(() => {
    asyncFnRef.current = asyncFn;
  }, [asyncFn]);

  // Track mounted state
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async (...args) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await asyncFnRef.current(...args);
      const data = response?.data?.results ?? response?.data ?? response;

      if (mountedRef.current) {
        setState({ data: Array.isArray(data) ? data : data, loading: false, error: null });
        onSuccess?.(data);
      }

      return { data, error: null };
    } catch (err) {
      const error = err.message || 'Erro inesperado';

      if (mountedRef.current) {
        setState(prev => ({ ...prev, loading: false, error }));
        onError?.(error);
      }

      return { data: null, error };
    }
  }, [onSuccess, onError]);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  // Execute immediately if requested
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    reset,
    setData: (data) => setState(prev => ({ ...prev, data })),
  };
}

/**
 * Hook for fetching data with automatic refetch capability.
 * Wraps useAsync with additional fetch-specific functionality.
 */
export function useFetch(fetchFn, deps = []) {
  const { data, loading, error, execute, setData } = useAsync(fetchFn, { immediate: true });

  // Refetch when dependencies change
  useEffect(() => {
    execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    data: data ?? [],
    loading,
    error,
    refetch: execute,
    setData,
  };
}

export default useAsync;
