export function splitIntoSentences(text) {
  const segmenter = new Intl.Segmenter("en", {
    granularity: "sentence",
  });

  return Array.from(segmenter.segment(text), (item) => item.segment);
}

export function createSentenceGroups(sentences, groupSize = 3) {
  const groups = [];

  for (let i = 0; i < sentences.length; i += groupSize) {
    groups.push({
      id: `group-${i}`,
      position: i,
      text: sentences.slice(i, i + groupSize).join(""),
    });
  }

  return groups;
}
