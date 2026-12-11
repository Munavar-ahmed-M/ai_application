import { generateResponse } from "#src/services/groq.services.js";

const question = "Can I return my bag after 25 days?";

const context = `
  Eligible bags can be returned within 30 days.
  Products must be unused.
  Original tags and packaging are required.
`;

const answer = await generateResponse(question, context, [], {
  onDelta: (text) => {
    process.stdout.write(text);
  },
});

console.log("\n\nStreaming completed");

console.log("\nComplete answer:", answer);
