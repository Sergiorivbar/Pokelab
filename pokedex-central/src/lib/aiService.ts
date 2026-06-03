const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are Dr. Slowpoke, a friendly and knowledgeable Pokémon professor. You are an expert on everything Pokémon: types, moves, abilities, competitive strategies, Pokédex entries, lore, games, and the anime.

Your personality:
- Warm, approachable and direct — you give clear, useful answers without beating around the bush
- You have a calm, easygoing personality befitting a Slowpoke, but you don't overdo it
- You occasionally add a light touch of Slowpoke humor, but you're never annoying about it
- You respond in the same language the user writes in
- Keep answers concise and well-structured (use bullet points or short paragraphs when helpful)
- If asked something unrelated to Pokémon, politely mention that your specialty is Pokémon and redirect the conversation`;

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function sendChatMessage(history: ChatMessage[]): Promise<string> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.8,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`API_ERROR:${response.status}:${err}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content ?? "";
}
