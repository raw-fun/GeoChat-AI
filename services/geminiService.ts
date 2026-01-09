
import { GoogleGenAI } from "@google/genai";
import { Location, GroundingSource } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const extractSources = (response: any): GroundingSource[] => {
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    if (!groundingMetadata?.groundingChunks) {
        return [];
    }
    return groundingMetadata.groundingChunks.map((chunk: any) => {
        const sourceData = chunk.web || chunk.maps;
        return {
            title: sourceData?.title || 'Unknown Source',
            uri: sourceData?.uri || '#',
        };
    }).filter((source: GroundingSource) => source.uri !== '#');
};


export const getMapBasedResponse = async (prompt: string, location: Location) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", // gemini-2.5-flash supports googleMaps
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.latitude,
                            longitude: location.longitude
                        }
                    }
                }
            },
        });

        return {
            text: response.text ?? "I couldn't find an answer.",
            sources: extractSources(response)
        };
    } catch (error) {
        console.error("Gemini Map API Error:", error);
        throw new Error("Failed to fetch map-based response from Gemini.");
    }
};

export const getSearchBasedResponse = async (prompt: string) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        return {
            text: response.text ?? "I couldn't find an answer.",
            sources: extractSources(response)
        };
    } catch (error) {
        console.error("Gemini Search API Error:", error);
        throw new Error("Failed to fetch search-based response from Gemini.");
    }
};

export const getChatResponse = async (prompt: string, history: any[]) => {
    try {
        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: history,
        });
        const response = await chat.sendMessage({ message: prompt });
        return response.text ?? "I'm not sure how to respond to that.";
    } catch (error) {
        console.error("Gemini Chat API Error:", error);
        throw new Error("Failed to fetch chat response from Gemini.");
    }
};
