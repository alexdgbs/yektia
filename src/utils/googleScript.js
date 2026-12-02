const GOOGLE_SCRIPT_URL = "https://accounts.google.com/gsi/client";

let loadingPromise = null;

// Solo se carga al usar el inicio con Google.
export function loadGoogleIdentityScript() {
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (loadingPromise) return loadingPromise;
  loadingPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => {
      loadingPromise = null;
      resolve(false);
    };
    document.body.append(script);
  });
  return loadingPromise;
}
