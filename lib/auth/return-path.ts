// Only locally generated checkout destinations may survive a sign-in.
const uuid = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
const route = new RegExp(
  `^/(?:edit/[a-z0-9_-]+[?]resume=${uuid}|(?:payment|success)[?]instance=${uuid})$`,
  "i",
);

export function returnPath(value?: string | null) {
  return value && route.test(value) ? value : "/dashboard";
}

export function signInDestination(role: string, value?: string | null) {
  const target = returnPath(value);
  return target === "/dashboard" && role === "ADMIN" ? "/admin" : target;
}
export function failedPath(value?: string | null) {
  const target = returnPath(value);
  return target.startsWith("/edit/")
    ? target + "&cancelled=1"
    : "/login?error=auth_failed";
}
