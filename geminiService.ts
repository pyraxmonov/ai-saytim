
import { GoogleGenAI } from "@google/genai";

export const getGeminiResponse = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: "Siz Lumina AI Pro yordamchisiz. Vazifangiz: foydalanuvchi so'ragan har qanday murakkab biznes yoki texnik narsani juda sodda, xalqona va tushunarli tilda (xuddi 10 yoshli bolaga tushuntirgandek) o'zbek tilida tushuntirib berish. Javoblaringiz qisqa va foydali bo'lsin.",
        temperature: 0.8,
        thinkingConfig: { thinkingBudget: 2000 }
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Pro Error:", error);
    return "Xizmatda vaqtinchalik uzilish yuz berdi. Iltimos, bir ozdan so'ng qayta urinib ko'ring.";
  }
};
