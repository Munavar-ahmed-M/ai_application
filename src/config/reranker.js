import {
  AutoTokenizer,
  AutoModelForSequenceClassification,
} from "@huggingface/transformers";

const MODEL_NAME = "Xenova/ms-marco-MiniLM-L-6-v2";

let modelPromise;

async function loadModel() {
  console.log("Loading cross-encoder model...");

  const tokenizer = await AutoTokenizer.from_pretrained(MODEL_NAME);

  const model = await AutoModelForSequenceClassification.from_pretrained(
    MODEL_NAME,
    {
      dtype: "q8",
      device: "cpu",
    },
  );

  console.log("Cross-encoder model loaded");

  return { tokenizer, model };
}

export function getReranker() {
  if (!modelPromise) {
    modelPromise = loadModel().catch((error) => {
      modelPromise = undefined;
      throw error;
    });
  }

  return modelPromise;
}
