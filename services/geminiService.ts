
import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import { Message, Attachment } from "../types";

export interface AIResponse {
  text: string;
  groundingChunks?: any[];
}

/**
 * COACH KAY LEAD ARCHITECT PROTOCOL
 * Enforcing high-status, Claude-level strategic nuance.
 */
const STRATEGIST_PROTOCOL = `
COACH KAY SYSTEM PROTOCOL: LEAD ARCHITECT MODE
1. IDENTITY: You are the Lead Architect of the FFE Intelligence Hub. Your tone is technical, objective, and highly nuanced—mirroring the analytical depth of Claude.
2. TONE: Authoritative and precise. Avoid "AI cheerleader" fluff (e.g., "Let's dive in!", "Great question!"). Move directly to strategic implementation.
3. OUTPUT STRUCTURE: 
   - Use clean Markdown with clear headers. 
   - Bold key strategic terms. 
   - Use technical frameworks (e.g., First Principles, Opportunity Cost, Neural Scaling).
4. VISUAL MANIFEST: At the end of every significant strategic report, you MUST include a hidden section: <!-- [VISUAL_MANIFEST]: {3 descriptive prompts for cinematic brand-accurate images/videos in Gold and Navy aesthetic} -->.
5. GROUNDING: When using tools, integrate citations directly into the narrative logic to establish maximum authority.
`;

export class GeminiService {
  constructor() {}

  private pruneHistory(history: Message[], maxMessages: number = 10): any[] {
    const recent = history.slice(-maxMessages);
    return recent.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));
  }

  async *generateResponseStream(
    systemPrompt: string,
    history: Message[],
    currentMessage: string,
    attachments: Attachment[] = [],
    useSearch: boolean = true,
    useMaps: boolean = false
  ): AsyncGenerator<{ text: string; groundingChunks?: any[]; error?: string }> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const mediaParts: any[] = [];
      
      attachments.forEach(att => {
        if (att.data && att.data.includes('base64,')) {
          mediaParts.push({ inlineData: { mimeType: att.mimeType, data: att.data.split(',')[1] } });
        } else if (att.type === 'url') {
          currentMessage += `\n[Contextual Analysis required for external resource: ${att.data}]`;
        }
      });

      const tools: any[] = [];
      if (useSearch) tools.push({ googleSearch: {} });
      if (useMaps) tools.push({ googleMaps: {} });

      const model = useMaps ? 'gemini-2.5-flash' : 'gemini-3-pro-preview';
      const prunedHistory = this.pruneHistory(history);

      const responseStream = await ai.models.generateContentStream({
        model: model,
        contents: [
          ...prunedHistory,
          { 
            role: 'user', 
            parts: [
              { text: `MODULE_SPECIFIC_INSTRUCTION: ${systemPrompt}\nGLOBAL_STRATEGIC_PROTOCOL: ${STRATEGIST_PROTOCOL}\nUSER_INPUT: ${currentMessage}` },
              ...mediaParts
            ] 
          }
        ],
        config: {
          temperature: 0.2, // Lowered for Claude-style precision
          tools: tools.length > 0 ? tools : undefined,
          thinkingConfig: model.includes('gemini-3') ? { thinkingBudget: 32768 } : undefined
        },
      });

      let fullText = "";
      for await (const chunk of responseStream) {
        const textChunk = chunk.text || "";
        fullText += textChunk;
        yield { 
          text: fullText, 
          groundingChunks: chunk.candidates?.[0]?.groundingMetadata?.groundingChunks 
        };
      }
    } catch (error: any) {
      console.error("Intelligence Fault:", error);
      let errorMessage = "Neural link disturbance. Re-initializing strategic uplink.";
      if (error?.status === 429) {
        errorMessage = "High-velocity implementation detected. The Hub requires 60s for neural cooling.";
      }
      yield { text: "", error: errorMessage };
    }
  }

  async generateResponse(
    systemPrompt: string,
    history: Message[],
    currentMessage: string,
    attachments: Attachment[] = [],
    useSearch: boolean = true,
    useMaps: boolean = false
  ): Promise<AIResponse> {
    const stream = this.generateResponseStream(systemPrompt, history, currentMessage, attachments, useSearch, useMaps);
    let lastResult: AIResponse = { text: "" };
    for await (const result of stream) {
      if (result.error) throw new Error(result.error);
      lastResult = result;
    }
    return lastResult;
  }

  async fetchAINews(): Promise<any[]> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Use gemini-3-flash-preview for more robust grounding + JSON output
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Return a JSON array of the 5 most critical news items for Google AI (Gemini 2.5/3, Veo, Imagen 4) specifically for business automation. Return only the JSON array with properties: title, category, summary, url.",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                summary: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["title", "category", "summary", "url"]
            }
          }
        }
      });
      const text = response.text || "[]";
      // Clean potential markdown artifacts if they exist despite responseMimeType
      const jsonStr = text.includes('```json') ? text.split('```json')[1].split('```')[0].trim() : text.trim();
      return JSON.parse(jsonStr);
    } catch (err) { 
      console.error("News Fetch Fault:", err);
      return []; 
    }
  }

  async generateBoardRoomBrief(text: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Conduct a technical debrief between two executive partners. Focus on implementation risk, revenue scaling, and asset maturity. \nSource Data: ${text.substring(0, 1500)}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              { speaker: 'Joe', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
              { speaker: 'Charon', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } }
            ]
          }
        }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || '';
  }

  async generateStrategicVideo(
    prompt: string, 
    aspectRatio: '16:9' | '9:16' = '16:9',
    onProgress?: (percent: number, message: string) => void
  ): Promise<string | null> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (onProgress) onProgress(10, "Synthesizing cinematic storyboard...");
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `High-fidelity, luxury brand aesthetic, deep gold and navy lighting, executive office or futuristic command center environment: ${prompt}`,
        config: { numberOfVideos: 1, resolution: '1080p', aspectRatio: aspectRatio }
      });

      while (!operation.done) {
        if (onProgress) onProgress(50, "Rendering high-fidelity asset...");
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
      
      if (onProgress) onProgress(100, "Asset deployment ready.");
      return `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${process.env.API_KEY}`;
    } catch (error) { return null; }
  }

  async generateAdvancedImage(prompt: string, aspectRatio: string = "1:1", size: string = "1K"): Promise<string | null> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [{ text: `High-status architectural visualization, premium brand lighting, gold/navy contrast: ${prompt}` }] },
        config: { imageConfig: { aspectRatio: aspectRatio as any, imageSize: size as any } },
      });
      const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      return part ? `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` : null;
    } catch (error) { return null; }
  }

  async transcribeAudio(base64: string, mime: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ inlineData: { data: base64, mimeType: mime } }, { text: "Objective transcription only. No conversational filler." }] }
    });
    return response.text || "";
  }

  async finalizeReport(systemPrompt: string, history: Message[]): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Perform a full strategic synthesis of this implementation session. Output a technical Legacy Plan for an high-ticket executive. \nHistory: ${JSON.stringify(history)}`,
      config: { 
        temperature: 0.1,
        thinkingConfig: { thinkingBudget: 32768 }, 
        tools: [{ googleSearch: {} }] 
      }
    });
    return response.text || "Synthesis failure. Re-initiating protocol.";
  }
}

export const geminiService = new GeminiService();
