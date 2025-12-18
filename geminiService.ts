
import { GoogleGenAI, Type } from "@google/genai";

// 兼容性获取 API Key
const apiKey = (typeof process !== 'undefined' && process.env.API_KEY) || "";

export const brainService = {
  async analyzeThoughts(dump: string) {
    if (!apiKey) {
      console.warn("API_KEY is missing. Gemini service is disabled.");
      return {
        dailyTasks: ["请先配置 API Key", "查看 Netlify 环境变量设置"],
        weeklyTasks: [],
        command: "系统未就绪"
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `这是用户的大脑想法倾倒： "${dump}"。
      请以马斯克的第一原理思维分析：
      1. 提取出今天必须完成的、最核心的4件事。
      2. 将其他琐碎或长远的事项归类为“本周待办”。
      3. 给出一句极简的、具有冲击力的动力指令。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dailyTasks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "最多4个最核心任务" },
            weeklyTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
            command: { type: Type.STRING }
          },
          required: ["dailyTasks", "weeklyTasks", "command"]
        }
      }
    });
    return JSON.parse(response.text);
  }
};
