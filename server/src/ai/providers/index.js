import { OwlAlphaProvider } from "./OwlAlphaProvider.js";

const providers = {
  owl: () => new OwlAlphaProvider(),
};

export function getAIProvider() {
  const key = (process.env.AI_PROVIDER || "owl").toLowerCase();
  const make = providers[key] || providers.owl;
  return make();
}
