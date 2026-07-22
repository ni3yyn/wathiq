import { useCallback, useRef, useState } from 'react';

const TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Client-side validation before firing the network request.
 * Returns an array of Arabic error strings (empty = valid).
 */
function validate({ ingredients, productType }) {
  const errors = [];
  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    errors.push('أضف مكوناً واحداً على الأقل.');
  }
  if (Array.isArray(ingredients) && ingredients.length > 60) {
    errors.push('عدد المكونات كبير جداً (الحد الأقصى 60).');
  }
  if (!productType) {
    errors.push('اختر نوع المنتج.');
  }
  return errors;
}

/**
 * useWathiqAnalysis
 * ─────────────────
 * Handles: request cancellation (StrictMode/unmount-safe), 8s timeouts,
 * bounded retries on transient failures (5xx/429/timeout only), and
 * input validation — so components stay free of fetch plumbing.
 *
 * @param {string} apiUrl   - The endpoint to POST to.
 *                            Currently: 'https://oilguard-backend.vercel.app/api/evaluate.js'
 *                            Later (with proxy): 'https://your-proxy.example.com/api/wathiq/analyze'
 * @param {string} [storeId] - Optional. Included in payload for future proxy compatibility.
 *
 * @returns {{ run, retry, cancel, isLoading, result, error }}
 *
 * result shape: { safetyScore: number, matchStatus: string, alerts: Array }
 */
export function useWathiqAnalysis({ apiUrl, storeId } = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const abortRef    = useRef(null);
  const lastArgsRef = useRef(null);

  const run = useCallback(
    async ({ ingredients, productType, userProfile, selectedClaims = [] }) => {
      // Save for retry
      lastArgsRef.current = { ingredients, productType, userProfile, selectedClaims };

      // Validate before touching the network
      const validationErrors = validate({ ingredients, productType });
      if (validationErrors.length) {
        setError(validationErrors.join(' '));
        setResult(null);
        return;
      }

      // Cancel any in-flight request before starting a new one
      abortRef.current?.abort();

      setIsLoading(true);
      setError(null);

      const payload = {
        ...(storeId ? { store_id: storeId } : {}),
        ingredients_list: ingredients,
        product_type: productType,
        user_profile: userProfile || {},
        selected_claims: selectedClaims,
      };

      let lastErr;

      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        const controller = new AbortController();
        abortRef.current = controller;
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

        try {
          const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
          clearTimeout(timer);

          if (!res.ok) {
            // Retry server errors / rate limits — not client errors (400)
            if ((res.status >= 500 || res.status === 429) && attempt < MAX_RETRIES) {
              await sleep(300 * 2 ** attempt);
              continue;
            }
            const body = await res.json().catch(() => ({}));
            throw new Error(body.error || `خطأ في السيرفر: ${res.status}`);
          }

          const data = await res.json();
          setResult({
            safetyScore: data.safety?.score    ?? data.safetyScore    ?? 0,
            matchStatus: data.personalMatch?.status ?? data.matchStatus ?? 'unknown',
            alerts:      data.user_specific_alerts  ?? data.alerts      ?? [],
          });
          setIsLoading(false);
          return;

        } catch (err) {
          clearTimeout(timer);
          lastErr = err;
          const isAbort = err.name === 'AbortError';

          if (attempt === MAX_RETRIES) break;

          if (isAbort) {
            // Timeout — retry with backoff
            await sleep(300 * 2 ** attempt);
            continue;
          }
          break; // Non-retryable error
        }
      }

      setIsLoading(false);
      if (lastErr?.name === 'AbortError') {
        setError('استغرق التحليل وقتاً طويلاً. حاول مرة أخرى.');
      } else {
        setError(lastErr?.message || 'تعذر الاتصال بخدمة التحليل.');
      }
    },
    [apiUrl, storeId]
  );

  const retry = useCallback(() => {
    if (lastArgsRef.current) run(lastArgsRef.current);
  }, [run]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
  }, []);

  return { run, retry, cancel, isLoading, result, error };
}
