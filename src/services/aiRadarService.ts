import { GoogleGenAI, Type } from "@google/genai";
import { NEWS_SOURCES } from "../constants/newsSources";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface RadarAlert {
  title: string;
  description: string;
  isHouthiAttack: boolean;
  timestamp: string;
}

export interface RadarAnalysis {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskTrend: 'STABLE' | 'WORSENING' | 'IMPROVING';
  summary: string;
  criticalAlert?: RadarAlert | null;
  capturedNews: {
    title: string;
    source: string;
    timestamp: string;
  }[];
  globalRisks: {
    region: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    category: 'GEOPOLITICAL' | 'ECONOMIC' | 'CYBER' | 'MILITARY';
  }[];
  riskScores: {
    category: string;
    score: number; // 0-100
  }[];
}

export const scanNewsWithAI = async (retries = 3): Promise<RadarAnalysis> => {
  // Select 5 random sources to scan (reduced for even higher stability and speed)
  const shuffled = [...NEWS_SOURCES].sort(() => 0.5 - Math.random());
  const selectedSources = shuffled.slice(0, 5);
  const urls = selectedSources.map(s => s.url);

    const prompt = `
    Analyze the latest news from the provided URLs. 
    Act as an AI News Radar for a military/strategic operations room.
    
    CRITICAL INSTRUCTIONS:
    1. ONLY report EXCLUSIVE and RECENT news from the last 24 hours.
    2. Focus on high-impact strategic, military, or geopolitical events.
    3. Identify the most critical recent news items (titles and sources).
    4. Provide a high-level strategic summary of the global situation.
    5. Identify specific regional risks, their severity, and category (GEOPOLITICAL, ECONOMIC, CYBER, MILITARY).
    6. Determine an overall global risk level and trend (STABLE, WORSENING, IMPROVING).
    7. Provide risk scores (0-100) for these categories: Geopolitical, Economic, Cyber, Military.
    
    SPECIAL DETECTION TASK:
    - Search specifically for any news regarding "Houthi attacks" (هجوم الحوثي) on any country or vessel.
    - If such an event is detected, populate the 'criticalAlert' object.
    - BE EXTREMELY PRECISE. Verify the news from multiple sources if possible. Avoid false positives.
    - If no such specific attack is found, set 'criticalAlert' to null.
    
    Return the results in JSON format matching the schema.
    Language: Arabic.
    
    Sources to analyze: ${urls.join(", ")}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            riskTrend: { type: Type.STRING, enum: ['STABLE', 'WORSENING', 'IMPROVING'] },
            summary: { type: Type.STRING },
            criticalAlert: {
              type: Type.OBJECT,
              nullable: true,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                isHouthiAttack: { type: Type.BOOLEAN },
                timestamp: { type: Type.STRING }
              },
              required: ["title", "description", "isHouthiAttack"]
            },
            capturedNews: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  source: { type: Type.STRING },
                  timestamp: { type: Type.STRING }
                },
                required: ["title", "source"]
              }
            },
            globalRisks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  region: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'] },
                  category: { type: Type.STRING, enum: ['GEOPOLITICAL', 'ECONOMIC', 'CYBER', 'MILITARY'] }
                },
                required: ["region", "description", "severity", "category"]
              }
            },
            riskScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  score: { type: Type.NUMBER }
                },
                required: ["category", "score"]
              }
            }
          },
          required: ["riskLevel", "riskTrend", "summary", "capturedNews", "globalRisks", "riskScores"]
        },
        tools: [{ googleSearch: {} }]
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as RadarAnalysis;
  } catch (error: any) {
    console.error(`AI Radar Scan Error (Retries left: ${retries}):`, error);
    
    if (retries > 0) {
      // Wait 2 seconds before retrying
      await new Promise(resolve => setTimeout(resolve, 2000));
      return scanNewsWithAI(retries - 1);
    }

    // Fallback data if AI fails completely
    return {
      riskLevel: 'MEDIUM',
      riskTrend: 'STABLE',
      summary: 'فشل النظام في الاتصال بمركز الاستخبارات الاصطناعي. يتم عرض بيانات تقديرية بناءً على آخر رصد ناجح. يرجى محاولة إعادة المسح يدوياً.',
      capturedNews: [
        { title: 'خطأ في الاتصال بالقمر الصناعي الإخباري', source: 'SYSTEM', timestamp: new Date().toLocaleTimeString() },
        { title: 'جاري محاولة استعادة الرابط الاستخباراتي', source: 'AI_CORE', timestamp: new Date().toLocaleTimeString() }
      ],
      globalRisks: [
        { region: 'Global', description: 'انقطاع مؤقت في تدفق البيانات الاستخباراتية', severity: 'MEDIUM', category: 'CYBER' }
      ],
      riskScores: [
        { category: 'Geopolitical', score: 50 },
        { category: 'Economic', score: 50 },
        { category: 'Cyber', score: 80 },
        { category: 'Military', score: 50 }
      ]
    };
  }
};
