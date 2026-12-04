import { rewriteQuery } from "#src/services/rewrite.service.js";

const history = [
  {
    role: "user",
    content: "Can I return my shoes after 25 days?",
  },
  {
    role: "assistant",
    content: "Yes, unused shoes can be returned within 30 days.",
  },
];

const question = "How much will they charge?";

const rewrittenQuery = await rewriteQuery(question, history);

console.log("Original query:", question);
console.log("Rewritten query:", rewrittenQuery);
