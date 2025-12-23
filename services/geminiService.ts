
import { GoogleGenAI, Type } from "@google/genai";
import { VideoClip } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeVideoForClips = async (videoName: string, duration: number): Promise<VideoClip[]> => {
  const prompt = `
    Analyze this video segment info. I have a video titled "${videoName}" with duration ${duration} seconds.
    I need you to identify 3 potential viral clips (15-60s each).
    Focus on:
    1. Emotional hooks (words like "secret", "mistake", "why", "shocking").
    2. High energy sections.
    3. Clear message/takeaway.

    For each clip, provide:
    - Start and End time.
    - A catchy title.
    - A virality score (High/Medium/Low).
    - A list of words for subtitles with start/end relative timestamps.
    - Suggested emojis for specific timestamps.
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
            id: { type: Type.STRING },
            startTime: { type: Type.NUMBER },
            endTime: { type: Type.NUMBER },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            viralityScore: { type: Type.STRING },
            subtitles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  start: { type: Type.NUMBER },
                  end: { type: Type.NUMBER },
                  highlight: { type: Type.BOOLEAN }
                },
                required: ["text", "start", "end"]
              }
            },
            emojis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.NUMBER },
                  emoji: { type: Type.STRING }
                },
                required: ["time", "emoji"]
              }
            }
          },
          required: ["id", "startTime", "endTime", "title", "viralityScore", "subtitles", "emojis"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse clips", e);
    return [];
  }
};
