/**
 * Free local rule-based model provider for Omega.
 * Omega's runtime, tools, traces and handoffs are real; the "model" is a
 * deterministic local planner so the crew runs with no API key and no cost.
 * Set OMEGA_MODEL=vendor:model (plus that vendor's key in env) to use a real
 * LLM instead — see README. This provider is labelled honestly in every log.
 */
export function createRuleProvider(plan, finalText) {
  let step = 0;
  return {
    id: "night-crew-local-rules",
    supports: ["text"],
    billing: "free",
    async generate() {
      if (step < plan.length) {
        const { tool, args } = plan[step++];
        return { content: "", toolCalls: [{ id: `call-${step}`, name: tool, arguments: args ?? {} }] };
      }
      return { content: finalText };
    },
  };
}
