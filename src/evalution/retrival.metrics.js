function getTopK(retrieved, k) {
  return [...new Set(retrieved)].slice(0, k);
}

export function precisionAtK(retrieved, relevant, k) {
  const topK = getTopK(retrieved, k);
  const relevantSet = new Set(relevant);

  const matches = topK.filter((id) => relevantSet.has(id));

  return matches.length / k;
}

export function recallAtK(retrieved, relevant, k) {
  const relevantSet = new Set(relevant);

  if (relevantSet.size === 0) return null;

  const matches = getTopK(retrieved, k).filter((id) => relevantSet.has(id));

  return matches.length / relevantSet.size;
}

export function hitAtK(retrieved, relevant, k) {
  const relevantSet = new Set(relevant);

  return getTopK(retrieved, k).some((id) => relevantSet.has(id)) ? 1 : 0;
}

export function reciprocalRankAtK(retrieved, relevant, k) {
  const relevantSet = new Set(relevant);

  const index = getTopK(retrieved, k).findIndex((id) => relevantSet.has(id));

  return index === -1 ? 0 : 1 / (index + 1);
}

export function evaluateRetrieval(retrieved, relevant, k = 5) {
  if (!Number.isInteger(k) || k <= 0) {
    throw new Error("K must be a positive integer");
  }

  if (relevant.length === 0) {
    throw new Error("No ground truth labels");
  }

  return {
    precision: precisionAtK(retrieved, relevant, k),

    recall: recallAtK(retrieved, relevant, k),

    hit: hitAtK(retrieved, relevant, k),

    reciprocalRank: reciprocalRankAtK(retrieved, relevant, k),

    ndcg: ndcgAtK(retrieved, relevant, k),
  };
}

export function ndcgAtK(retrieved, relevant, k) {
  const relevantSet = new Set(relevant);

  if (relevantSet.size === 0) return null;

  const topK = getTopK(retrieved, k);

  let dcg = 0;

  // 1. Calculate actual ranking score
  for (let i = 0; i < topK.length; i++) {
    const relevance = relevantSet.has(topK[i]) ? 1 : 0;

    const rank = i + 1;

    dcg += relevance / Math.log2(rank + 1);
  }

  // 2. Calculate ideal ranking score
  let idcg = 0;

  const idealCount = Math.min(relevantSet.size, k);

  for (let i = 0; i < idealCount; i++) {
    const rank = i + 1;

    idcg += 1 / Math.log2(rank + 1);
  }

  // 3. Normalize the score
  return idcg === 0 ? 0 : dcg / idcg;
}
