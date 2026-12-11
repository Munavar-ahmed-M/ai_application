import { compressContext } from "#src/services/compression.service.js";

const question = "Can I return a bag that I purchased yesterday?";

const chunks = [
  {
    id: "A",
    source: "return_policy.pdf",
    page: 1,
    text: `
      Welcome to ShopHarbor.
      We sell a wide range of products.
      Our mobile application is available for customers.
      Bags can be returned within 30 days of delivery.
      Returned bags must be unused.
      Original tags and packaging are required.
      Personalized bags are not eligible for returns.
      Return pickup charges are INR 99.
      Customers can initiate returns through their account.
      Our website supports multiple payment methods.
      New collections are launched every month.
      Customers can subscribe to our newsletter.
    `,
  },
];

console.time("CompressionEngine");

const results = await compressContext(question, chunks);

console.timeEnd("CompressionEngine");

console.log("Original context:");
console.log(chunks[0].text);

console.log("Compressed context:");
console.log(results[0].text);

const before = chunks[0].text.length;
const after = results[0].text.length;

console.log({
  originalCharacters: before,
  compressedCharacters: after,
  reduction: `${((1 - after / before) * 100).toFixed(2)}%`,
});
