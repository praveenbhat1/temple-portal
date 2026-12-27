const OPTIMIZABLE_HOSTS = ["res.cloudinary.com", "firebasestorage.googleapis.com"];

/** Hosts outside the next.config allow-list are served as-is rather than throwing. */
export function isOptimizableHost(url: string): boolean {
  try {
    return OPTIMIZABLE_HOSTS.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}
