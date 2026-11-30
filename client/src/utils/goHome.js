// "/" is served by the new Next.js site on hireox.in. A client-side navigate("/")
// would render this app's old Home instead, so home is always a full page load.
export function goHome({ replace = false } = {}) {
  if (replace) window.location.replace("/");
  else window.location.assign("/");
}
