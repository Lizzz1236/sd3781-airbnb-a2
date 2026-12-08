/** Keep attribution visible without sending guests to Airbnb or its redirects. */
export function clickableCreditUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return undefined;
  }
  if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password) {
    return undefined;
  }

  // Inspect the whole destination, not just its host: a non-Airbnb redirect
  // endpoint can carry an Airbnb URL in its path, query or fragment.
  const airbnbDestination = /(?:^|[^a-z0-9-])(?:airbnb\.[a-z0-9.-]+|abnb\.me|air\.tl)(?=$|[^a-z0-9-])/i;
  let decoded = value;
  for (let depth = 0; depth < 8; depth += 1) {
    if (airbnbDestination.test(decoded)) return undefined;
    let next: string;
    try {
      next = decodeURIComponent(decoded);
    } catch {
      // Keep valid URLs with a literal percent sign; decoded segments still
      // reveal encoded redirect destinations when another segment is invalid.
      next = decoded.replace(/(?:%[0-9a-f]{2})+/gi, (segment) => {
        try { return decodeURIComponent(segment); } catch { return segment; }
      });
    }
    if (next === decoded) return value;
    decoded = next;
  }
  // Do not pass through a destination hidden behind excessive encoding.
  return undefined;
}
