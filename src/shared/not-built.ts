/** Marks a Phase 0 stub. Its owner replaces the whole function body. */
export function notBuilt(owner: string, what: string): never {
  throw new Error(`${what} is not built yet (owner: ${owner})`);
}
