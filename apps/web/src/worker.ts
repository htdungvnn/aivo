interface FetchBinding {
  fetch(request: Request): Promise<Response>;
}

export interface WebEnv {
  API: FetchBinding;
  ASSETS: FetchBinding;
}

export default {
  async fetch(request: Request, env: WebEnv): Promise<Response> {
    const path = new URL(request.url).pathname;
    // Preserve the public URL, cookies and Origin for first-party auth. Never
    // turn an API error/404 into the SPA document or follow an arbitrary URL.
    if (path === "/api" || path.startsWith("/api/")) {
      return env.API.fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
