import { useEffect, useState } from "react";

// Reuse successful API responses.
// This helps avoid unnecessary GitHub API requests.
const cache = new Map();

const CACHE_DURATION = 60 * 1000;


/**
 * Reusable data-fetching hook.
 *
 * Returns:
 * data
 * loading
 * error
 * refresh
 *
 * Features:
 * - Loading state
 * - Error handling
 * - HTTP status checking
 * - JSON content-type checking
 * - AbortController
 * - Response caching
 * - Refresh support
 */
export default function useFetch(url) {

  const [result, setResult] = useState({
    url: null,
    data: null,
    error: null,
    loading: false
  });

  const [version, setVersion] = useState(0);


  useEffect(() => {

    if (!url) return;

    const cached = cache.get(url);

    // Use recently cached data.
    if (
      cached &&
      Date.now() - cached.savedAt < CACHE_DURATION
    ) {
      setResult({
        url,
        data: cached.data,
        error: null,
        loading: false
      });

      return;
    }


    // Cancel requests when the URL changes
    // or the component is removed.
    const controller = new AbortController();

    setResult({
      url,
      data: null,
      error: null,
      loading: true
    });


    async function loadData() {

      try {

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            Accept: "application/vnd.github+json"
          }
        });


        // Handle GitHub API request limits.
        if (
          response.status === 403 ||
          response.status === 429
        ) {

          const details = await response.json().catch(() => null);

          throw new Error(
            details?.message ||
            "GitHub API request limit reached. Please try again later."
          );
        }


        // Handle missing users and repositories.
        if (response.status === 404) {

          throw new Error(
            "Resource not found. Check the GitHub username or repository name."
          );
        }


        // Check HTTP response status.
        if (!response.ok) {

          throw new Error(
            `Request failed with HTTP ${response.status}.`
          );
        }


        // Check that the server returned JSON.
        const contentType =
          response.headers.get("content-type") || "";

        if (!contentType.toLowerCase().includes("json")) {

          throw new Error(
            "The server returned an unexpected response format."
          );
        }


        // Convert the response body into JavaScript data.
        const data = await response.json();


        // Cache successful results.
        cache.set(url, {
          data,
          savedAt: Date.now()
        });


        setResult({
          url,
          data,
          error: null,
          loading: false
        });

      } catch (error) {

        // Ignore requests deliberately cancelled by cleanup.
        if (
          error.name !== "AbortError" &&
          !controller.signal.aborted
        ) {

          setResult({
            url,
            data: null,
            error: error.message || "A network error occurred.",
            loading: false
          });
        }
      }
    }


    loadData();

    return () => controller.abort();

  }, [url, version]);


  const cached = url ? cache.get(url) : null;

  const cacheIsFresh =
    cached &&
    Date.now() - cached.savedAt < CACHE_DURATION;

  const current = result.url === url;


  return {

    data: cacheIsFresh
      ? cached.data
      : current
        ? result.data
        : null,

    loading: !url
      ? false
      : cacheIsFresh
        ? false
        : current
          ? result.loading
          : true,

    error: current ? result.error : null,

    refresh: () => {

      if (!url) return;

      cache.delete(url);
      setVersion(previous => previous + 1);

    }

  };
}
