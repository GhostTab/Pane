export function createId(prefix = "p"): string {
  const n =
    typeof performance !== "undefined"
      ? performance.now().toString(36)
      : "id";
  return `${prefix}_${n}_${Math.floor(Math.random() * 1_000_000).toString(36)}`;
}
