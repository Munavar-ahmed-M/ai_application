import { validateEvidence } from "#src/services/evidence.service.js";

const chunks = [
  {
    id: "A",
    source: "return_policy.pdf",
    page: 1,
    text: "Unused bags can be returned within 30 days of delivery.",
  },
  {
    id: "B",
    source: "refund_policy.pdf",
    page: 1,
    text: "Return pickup charges are INR 99.",
  },
];

const testCases = [
  {
    question: "Can I return an unused bag after 25 days?",
    expected: true,
  },
  {
    question: "Can I return a bag after 90 days?",
    expected: true,
  },
  {
    question: "What is the return pickup charge?",
    expected: true,
  },
  {
    question: "Do VIP customers have a 90-day return period?",
    expected: false,
  },
  {
    question: "What is the CEO's salary?",
    expected: false,
  },
];

for (const test of testCases) {
  const result = await validateEvidence(test.question, chunks);

  console.log({
    question: test.question,
    expected: test.expected,
    actual: result.sufficient,
    passed: result.sufficient === test.expected,
    reason: result.reason,
  });
}
