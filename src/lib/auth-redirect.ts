const authReturnPaths = new Set(["/admin", "/odeme", "/hesabim/siparisler"]);

export function getSafeAuthReturnPath(value: string | null) {
  return value && authReturnPaths.has(value) ? value : null;
}

export function withAuthReturnPath(destination: string, returnPath: string | null) {
  const safePath = getSafeAuthReturnPath(returnPath);
  return safePath ? `${destination}?next=${encodeURIComponent(safePath)}` : destination;
}
