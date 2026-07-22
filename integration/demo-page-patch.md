# Patch: Hardening `ApiLandingPage.jsx` `runDemoAnalysis`

> **Status: already applied.** This document explains what changed and why,
> for future reference or for applying the same pattern elsewhere.

---

## Problem: the original bare fetch

```jsx
// ❌ BEFORE — original code
const runDemoAnalysis = async () => {
  setIsAnalyzing(true);
  setDemoResult(null);
  setApiError(null);

  try {
    const ingredientsArray = demoIngredients.split(',').map(i => i.trim()).filter(Boolean);

    const payload = {
      ingredients_list: ingredientsArray,
      product_type: productType,
      user_profile: {
        skinType: skinType,
        scalpType: scalpType,
        allergies: selectedAllergies,
        conditions: selectedConditions
      },
      selected_claims: []
    };

    const response = await fetch("https://oilguard-backend.vercel.app/api/evaluate.js", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`خطأ في السيرفر: ${response.status}`);

    const data = await response.json();

    setDemoResult({
      safetyScore: data.safety?.score || 0,
      matchStatus: data.personalMatch?.status || 'unknown',
      alerts: data.user_specific_alerts || [],
    });

  } catch (error) {
    console.error("API Error:", error);
    setApiError('تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً.');
  } finally {
    setIsAnalyzing(false);  // ← fires on every retry attempt, not just the last one
  }
};
```

---

## What was wrong — issue by issue

| Issue | Why it matters |
|---|---|
| No timeout | If the upstream hangs, the spinner runs forever. The user never knows if they should retry. |
| No retry | A single transient 5xx or a blip in network connectivity = permanent failure for that session. |
| Empty textarea hits the network | A completely empty `demoIngredients` fires a request with `ingredients_list: []`, burning a call and returning a meaningless result. |
| No cap on ingredient count | A malformed paste of 200 items still fires. |
| Generic error message for all failures | Timeout and a broken connection look identical to the user, who gets the same message regardless. |
| `finally { setIsAnalyzing(false) }` fires between retries | If you ever add retry logic around the original try/catch, the loading state collapses after attempt 1. |

---

## Fix applied

```jsx
// ✅ AFTER — hardened version (already in ApiLandingPage.jsx)

const DEMO_TIMEOUT_MS = 8000;
const DEMO_MAX_RETRIES = 2;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const validateDemoInput = (ingredients, type) => {
  const errors = [];
  const list = ingredients.split(',').map((i) => i.trim()).filter(Boolean);
  if (list.length === 0) errors.push('أضف مكوناً واحداً على الأقل.');
  else if (list.length > 60) errors.push('عدد المكونات كبير جداً (الحد الأقصى 60).');
  if (!type) errors.push('اختر نوع المنتج أولاً.');
  return { errors, list };
};

const runDemoAnalysis = async () => {
  // 1. Validate before touching the network
  const { errors, list: ingredientsArray } = validateDemoInput(demoIngredients, productType);
  if (errors.length) {
    setApiError(errors.join(' '));
    setDemoResult(null);
    return;
  }

  setIsAnalyzing(true);
  setDemoResult(null);
  setApiError(null);

  const payload = { ... };  // same shape as before

  let lastError;

  for (let attempt = 0; attempt <= DEMO_MAX_RETRIES; attempt++) {
    // 2. Abort after 8 seconds
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DEMO_TIMEOUT_MS);

    try {
      const response = await fetch('https://oilguard-backend.vercel.app/api/evaluate.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      // 3. Only retry 5xx and 429, never a 400
      if (!response.ok) {
        if ((response.status >= 500 || response.status === 429) && attempt < DEMO_MAX_RETRIES) {
          await sleep(300 * 2 ** attempt);  // 300ms, then 600ms
          continue;
        }
        throw new Error(`خطأ في السيرفر: ${response.status}`);
      }

      const data = await response.json();
      setDemoResult({ ... });
      setIsAnalyzing(false);  // 4. Loading state cleared exactly once, on final success
      return;

    } catch (error) {
      clearTimeout(timer);
      lastError = error;
      const isTimeout = error.name === 'AbortError';
      if (attempt === DEMO_MAX_RETRIES) break;
      if (isTimeout) {
        await sleep(300 * 2 ** attempt);
        continue;
      }
      break;
    }
  }

  // 5. Distinct messages for timeout vs. connection failure
  setApiError(
    lastError?.name === 'AbortError'
      ? 'استغرق التحليل وقتاً طويلاً. حاول مرة أخرى.'
      : 'تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً.'
  );
  setIsAnalyzing(false);  // 4. Loading state cleared exactly once, on final failure
};
```

---

## What changed — summary table

| Problem | Fix |
|---|---|
| No timeout — hung forever | `AbortController` + 8s timer per attempt, cleared immediately on success |
| No retry | Loop up to `DEMO_MAX_RETRIES = 2` times with `300ms → 600ms` exponential backoff |
| 5xx retried same as 400 | Only `status >= 500` and `429` retry; 4xx breaks immediately (malformed request won't succeed on retry) |
| Empty textarea hit the network | `validateDemoInput` runs before `setIsAnalyzing(true)` — no network call fired |
| 200+ ingredients pasted in | Hard cap at 60 items in `validateDemoInput` |
| Generic error message | Timeout → `"استغرق التحليل وقتاً طويلاً. حاول مرة أخرى."` / connection → the prior Arabic message |
| `finally` collapsed loading mid-retry | `setIsAnalyzing(false)` called only in the two terminal paths: `return` on success, end of function on failure |

---

## Next step: proxy

This patch makes the **client** resilient. The browser still calls the engine directly with no rate limiting.
When you're ready to add a proxy:

1. Point `apiUrl` at your proxy endpoint instead of `oilguard-backend.vercel.app`
2. Add `store_id: 'your-store-id'` to the payload
3. The timeout/retry/validation logic above carries over unchanged
