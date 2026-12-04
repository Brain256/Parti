const LAST_SEARCH_KEY = "parti:lastSearch";

/** Remember the last results URL so "Back to results" returns to the same search. */
export function rememberSearch(href: string) {
  try {
    sessionStorage.setItem(LAST_SEARCH_KEY, href);
  } catch {
    /* ignore */
  }
}

export function lastSearch(): string {
  try {
    return sessionStorage.getItem(LAST_SEARCH_KEY) ?? "/search";
  } catch {
    return "/search";
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without clipboard permission
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}
