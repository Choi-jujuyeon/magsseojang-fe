const MAX_CHARS = 11; // 노드 너비(192) 안에 들어오는 한글 기준 최대 글자 수

export function wrapNodeText(content) {
  const clean = (content ?? "").trim().replace(/\s+/g, " ");
  if (clean.length <= MAX_CHARS) return [clean];

  // 첫 번째 줄: MAX_CHARS 이내 마지막 공백에서 자르기
  let breakAt = clean.lastIndexOf(" ", MAX_CHARS);
  if (breakAt <= 0) breakAt = MAX_CHARS; // 공백 없으면 강제 자르기

  const l1 = clean.slice(0, breakAt);
  const rest = clean.slice(breakAt + (clean[breakAt] === " " ? 1 : 0)).trim();

  // 두 번째 줄: MAX_CHARS 초과 시 잘라서 ... 붙이기
  const l2 = rest.length > MAX_CHARS ? rest.slice(0, MAX_CHARS - 1) + "…" : rest;
  return [l1, l2];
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
