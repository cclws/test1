import { GoogleGenAI } from "@google/genai";
import { AI_SYSTEM_INSTRUCTION } from "../constants";

let ai: GoogleGenAI | null = null;

const getAIClient = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const getLevelHint = async (levelMap: string): Promise<string> => {
  try {
    const client = getAIClient();
    
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Current Level State:\n${levelMap}\n\nWhat should I do next?`,
      config: {
        systemInstruction: AI_SYSTEM_INSTRUCTION,
        temperature: 0.2, // Low temperature for more logical/deterministic responses
        maxOutputTokens: 100,
      }
    });

    return response.text || "I couldn't generate a hint right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I can't reach the AI assistant at the moment. Please check your API key.";
  }
};
