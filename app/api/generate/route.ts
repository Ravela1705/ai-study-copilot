import { GoogleGenAI, Type, Schema } from "@google/genai";
import { NextResponse } from "next/server";

// Initialize Gemini with the hidden environment variable key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Define the exact JSON schema we expect from Gemini
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING },
          back: { type: Type.STRING }
        },
        required: ["front", "back"]
      }
    },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          correctAnswerIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING }
        },
        required: ["question", "options", "correctAnswerIndex", "explanation"]
      }
    }
  },
  required: ["title", "flashcards", "quiz"]
};

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    // Check if input text exists
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide valid text or notes." },
        { status: 400 }
      );
    }

    // Call Gemini with strict JSON output formatting
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create study materials based on these notes: "${text}"`,
      config: {
        systemInstruction:
          "You are an educational assistant. Generate 3 to 5 flashcards and 3 multiple-choice quiz questions based on the provided text.",
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Received an empty response from AI.");
    }

    // Parse the JSON payload safely
    const data = JSON.parse(rawText);

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("AI Generation Error:", error);
    // Return structured error handling as required by the assignment
    return NextResponse.json(
      { error: "Failed to generate study content. Please try again." },
      { status: 500 }
    );
  }
}