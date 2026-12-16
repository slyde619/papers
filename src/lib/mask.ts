export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!domain) return "•••";
  const head = user.slice(0, Math.min(2, Math.max(1, user.length - 1)));
  return `${head}•••@${domain}`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}
