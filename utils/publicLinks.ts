
export function getWebBaseUrl() {
  const prod = process.env.EXPO_PUBLIC_WEB_BASE_URL;
  const dev = process.env.EXPO_PUBLIC_WEB_BASE_URL_DEV;

  if (__DEV__ && dev) return dev;
  if (prod) return prod;

  // fallback 
  return "https://webii-abbb6.web.app";
}

export function makePublicPageUrl(pageId: string) {
  const base = getWebBaseUrl().replace(/\/$/, "");
  return `${base}/public/${pageId}`;
}