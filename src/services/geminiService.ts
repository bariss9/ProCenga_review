import { GoogleGenAI, Type } from "@google/genai";
import { Detection, Zone, Insight } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY || "";

export async function generateAnimalInsights(
  detections: Detection[],
  zones: Zone[]
): Promise<Insight[]> {
  try {
    if (!apiKey) {
      console.warn("Gemini API key is not configured. Skipping AI insight generation.");
      return [];
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      As an Urban Animal AI Decision Support System, analyze the following detection data and zone statuses for a city.
      
      Detections (Summary):
      ${JSON.stringify(detections.slice(-50))}
      
      Zones:
      ${JSON.stringify(zones)}
      
      Generate 3 to 5 actionable insights for city management regarding stray animal welfare and resource distribution.
      Focus on identifying areas that need immediate feeding (high density, short stay) or medical attention (anomalies).
      
      Return the response as a JSON array of Insight objects matching this schema:
      interface Insight {
        title: string;
        message: string;
        zoneId?: string;
        priority: "info" | "warning" | "alert";
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              message: { type: Type.STRING },
              zoneId: { type: Type.STRING },
              priority: { 
                type: Type.STRING,
                enum: ["info", "warning", "alert"]
              }
            },
            required: ["title", "message", "priority"]
          }
        }
      }
    });

    const insights = JSON.parse(response.text || "[]");
    return insights.map((ins: any) => ({
      ...ins,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    }));
  } catch (error) {
    console.error("Error generating insights:", error);
    return [];
  }
}
