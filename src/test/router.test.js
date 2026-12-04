import { routeQuery } from "#src/services/router.service.js";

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

const result = await routeQuery("Hi how are you ", history);

console.log(result);
