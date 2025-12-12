import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DatasetMode, PredictionResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the expected output schema for structured JSON response
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    conditionName: {
      type: Type.STRING,
      description: "The medical name of the identified skin condition.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 100.",
    },
    riskLevel: {
      type: Type.STRING,
      enum: ["Low", "Moderate", "High", "Critical"],
      description: "The severity or urgency of the condition.",
    },
    description: {
      type: Type.STRING,
      description: "A concise clinical description of the condition and observed morphology.",
    },
    visualFeatures: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of key visual identifiers (e.g., asymmetry, border irregularity, color variation).",
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of recommended next steps or treatments.",
    },
    disclaimer: {
      type: Type.STRING,
      description: "A mandatory medical disclaimer.",
    },
  },
  required: ["conditionName", "confidence", "riskLevel", "description", "visualFeatures", "recommendations", "disclaimer"],
};

export const analyzeSkinImage = async (
  base64Image: string,
  mode: DatasetMode
): Promise<PredictionResult> => {
  try {
    const modelId = "gemini-2.5-flash"; // Using Flash for speed and multimodal capabilities

    // Clean base64 string if it contains metadata header
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpg|jpeg|webp);base64,/, "");

    const datasetContext = getDatasetContext(mode);

    const prompt = `
      You are an expert Dermatologist and Computer Vision Specialist.
      Analyze the provided image of a skin area. 
      
      Context & Training Simulation:
      ${datasetContext}

      Task:
      1. Identify the skin condition visible in the image.
      2. Analyze visual features according to the ABCD rule (Asymmetry, Border, Color, Diameter) if applicable, or general morphology.
      3. Assess the risk level.
      4. Provide actionable recommendations.
      
      IMPORTANT: This is a screening tool. You MUST include a disclaimer that this is AI-generated and not a definitive medical diagnosis.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: prompt }
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.4, // Lower temperature for more analytical/medical responses
      },
    });

    if (response.text) {
      const result = JSON.parse(response.text) as PredictionResult;
      return result;
    } else {
      throw new Error("No analysis data received from the model.");
    }

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw new Error("Failed to analyze the image. Please try again with a clearer photo.");
  }
};

const getDatasetContext = (mode: DatasetMode): string => {
  switch (mode) {
    case DatasetMode.ONCOLOGY:
      return "Focus your analysis primarily on malignant and pre-malignant lesions (Melanoma, BCC, SCC). Compare features against the ISIC (International Skin Imaging Collaboration) archive standards.";
    case DatasetMode.INFECTION:
      return "Focus your analysis on bacterial, fungal, and viral infections (e.g., Ringworm, Impetigo, Herpes). Look for signs of inflammation, pustules, and scaling.";
    case DatasetMode.GENERAL:
    default:
      return "Perform a broad differential diagnosis covering common dermatological conditions including inflammatory, infectious, and neoplastic diseases. Reference standard dermatology atlases.";
  }
};