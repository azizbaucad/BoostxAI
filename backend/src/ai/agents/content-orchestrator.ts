import { Annotation, StateGraph, END, START } from "@langchain/langgraph";
import { ChatAnthropic } from "@langchain/anthropic";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const StateAnnotation = Annotation.Root({
  brandName: Annotation<string>(),
  industry: Annotation<string>(),
  tone: Annotation<string>(),
  keywords: Annotation<string[]>(),
  forbidden: Annotation<string[]>(),
  prompt: Annotation<string>(),
  type: Annotation<"TWEET" | "THREAD">(),
  language: Annotation<string>(),
  draft: Annotation<string>({ default: () => "", reducer: (_a, b) => b }),
  viralScore: Annotation<number>({ default: () => 0, reducer: (_a, b) => b }),
  safetyPassed: Annotation<boolean>({ default: () => false, reducer: (_a, b) => b }),
  safetyFlags: Annotation<string[]>({ default: () => [], reducer: (_a, b) => b }),
  finalContent: Annotation<string>({ default: () => "", reducer: (_a, b) => b }),
  recommendations: Annotation<string[]>({ default: () => [], reducer: (_a, b) => b }),
  attempts: Annotation<number>({ default: () => 0, reducer: (_a, b) => b }),
});

type ContentState = typeof StateAnnotation.State;

const llm = new ChatAnthropic({
  model: "claude-sonnet-4-6",
  maxTokens: 1024,
});

async function generateDraft(state: ContentState): Promise<Partial<ContentState>> {
  const systemPrompt = `Tu es un expert en création de contenu X (Twitter) pour ${state.brandName} (secteur: ${state.industry}).
Ton: ${state.tone}. Langue: ${state.language}.
Mots-clés à intégrer: ${state.keywords.join(", ")}.
Mots interdits: ${state.forbidden.join(", ")}.
${state.type === "THREAD" ? "Génère un thread numéroté (1/, 2/, 3/ ...) de 3 à 5 tweets." : "Génère un tweet de 280 caractères maximum."}`;

  const response = await llm.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(state.prompt),
  ]);

  return {
    draft: String(response.content),
    attempts: state.attempts + 1,
  };
}

async function evaluateDraft(state: ContentState): Promise<Partial<ContentState>> {
  const evalPrompt = `Évalue ce contenu X et donne un score viral de 0 à 100, en JSON strict:
{"score": <number>, "flags": [<list of issues>], "recommendations": [<list of improvements>]}

Contenu: ${state.draft}

Critères: accroche forte, clarté, émotion, appel à l'action, respect de la marque.
Flags si: contenu sensible, promesses excessives, hors-sujet.`;

  const response = await llm.invoke([new HumanMessage(evalPrompt)]);
  const text = String(response.content);

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]) as { score: number; flags: string[]; recommendations: string[] };
      return {
        viralScore: parsed.score ?? 60,
        safetyFlags: parsed.flags ?? [],
        safetyPassed: (parsed.flags ?? []).length === 0,
        recommendations: parsed.recommendations ?? [],
      };
    }
  } catch {
    // fallback defaults
  }

  return { viralScore: 60, safetyPassed: true, safetyFlags: [], recommendations: [] };
}

async function refineDraft(state: ContentState): Promise<Partial<ContentState>> {
  const refinePrompt = `Ce contenu a obtenu un score de ${state.viralScore}/100.
Problèmes: ${state.safetyFlags.join(", ")}.
Recommandations: ${state.recommendations.join(", ")}.

Améliore ce contenu:
${state.draft}

Génère une version améliorée directement, sans explications.`;

  const response = await llm.invoke([new HumanMessage(refinePrompt)]);
  return {
    draft: String(response.content),
    attempts: state.attempts + 1,
  };
}

function finalize(state: ContentState): Partial<ContentState> {
  return { finalContent: state.draft };
}

function shouldRefine(state: ContentState): "refine" | "finalize" {
  return state.viralScore < 65 && state.attempts < 2 ? "refine" : "finalize";
}

const workflow = new StateGraph(StateAnnotation)
  .addNode("generate", generateDraft)
  .addNode("evaluate", evaluateDraft)
  .addNode("refine", refineDraft)
  .addNode("finalize", finalize)
  .addEdge(START, "generate")
  .addEdge("generate", "evaluate")
  .addConditionalEdges("evaluate", shouldRefine, { refine: "refine", finalize: "finalize" })
  .addEdge("refine", "evaluate")
  .addEdge("finalize", END);

export const contentOrchestrator = workflow.compile();
export type { ContentState };
