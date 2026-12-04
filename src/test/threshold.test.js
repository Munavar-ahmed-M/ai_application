import { retrieveContext } from "#src/services/retrival.service.js";

const questions = [
  "Can I return my shoes after 25 days?",
  "What is the express delivery charge?",
  "How long does a UPI refund take?",
  "What is the CEO's salary?",
  "What is your warehouse address?",
  "How does photosynthesis work?",
];

for (const question of questions) {
  console.log("\nQuestion:", question);

  const results = await retrieveContext(question);

  console.table(
    results.map((result) => ({
      source: result.source,
      page: result.page,
      score: result.score.toFixed(4),
    })),
  );
}
