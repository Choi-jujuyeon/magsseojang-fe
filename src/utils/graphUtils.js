export function wrapNodeText(content) {
  const clean = (content ?? "").trim().replace(/\s+/g, " ");
  if (clean.length <= 12) return [clean];
  const half = Math.floor(clean.length / 2);
  const after = clean.indexOf(" ", half);
  const before = clean.lastIndexOf(" ", half);
  let breakAt = -1;
  if (after !== -1 && before !== -1) {
    breakAt = Math.abs(after - half) <= Math.abs(before - half) ? after : before;
  } else if (after !== -1) {
    breakAt = after;
  } else if (before !== -1) {
    breakAt = before;
  }
  if (breakAt === -1) {
    return [clean.slice(0, 12), clean.slice(12, 23) + (clean.length > 23 ? "..." : "")];
  }
  const l1 = clean.slice(0, breakAt);
  const rest = clean.slice(breakAt + 1);
  if (rest.length > 12) return [l1, rest.slice(0, 11) + "..."];
  return [l1, rest];
}

export function findLastMeaningfulNode(nodes, relations) {
  if (!nodes.length) return null;
  // 1. Leaf node: no outgoing relations
  const fromIds = new Set((relations ?? []).map((r) => r.from));
  const leaves = nodes.filter((n) => !fromIds.has(n.id));
  if (leaves.length > 0) return leaves[leaves.length - 1];
  // 2. Prefer worry
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].type === "worry") return nodes[i];
  }
  // 3. Prefer interpretation
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].type === "interpretation") return nodes[i];
  }
  // 4. Last node
  return nodes[nodes.length - 1];
}
