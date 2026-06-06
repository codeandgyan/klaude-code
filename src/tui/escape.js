export function esc(text) {
  return String(text)
    .replace(/\}/g, "\x00C\x00")
    .replace(/\{/g, "{open}")
    .replace(/\x00C\x00/g, "{close}");
}
