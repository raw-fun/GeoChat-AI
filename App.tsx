
import React, { useState, useEffect, useCallback } from 'react';
import { Chat } from './components/Chat';
import { Map } from './components/Map';
import { useGeolocation } from './hooks/useGeolocation';
import { getMapBasedResponse, getSearchBasedResponse, getChatResponse } from './services/geminiService';
import { Message, QueryType, GroundingSource } from './types';
import { LoadingIcon } from './components/icons/LoadingIcon';

const App: React.FC = () => {
  const { location, error: locationError, isLoading: isLocationLoading } = useGeolocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMessages([
      {
        id: Date.now(),
        text: "Hello! Ask me something about a location, a recent event, or just chat. For location-based questions, please allow access to your location.",
        sender: 'ai',
        sources: [],
      },
    ]);
  }, []);

  const determineQueryType = (prompt: string): QueryType => {
    const lowerCasePrompt = prompt.toLowerCase();
    const mapKeywords = ['nearby', 'near me', 'find', 'restaurant', 'cafe', 'park', 'directions to', 'how far', 'closest', 'where is'];
    const searchKeywords = ['who is', 'what is the latest', 'news about', 'won the', 'what happened'];

    if (mapKeywords.some(keyword => lowerCasePrompt.includes(keyword))) {
      return QueryType.Map;
    }
    if (searchKeywords.some(keyword => lowerCasePrompt.includes(keyword))) {
      return QueryType.Search;
    }
    return QueryType.Chat;
  };

  const handleSendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    const userMessage: Message = {
      id: Date.now(),
      text: prompt,
      sender: 'user',
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const queryType = determineQueryType(prompt);
    let responseText = '';
    let sources: GroundingSource[] = [];

    try {
      if (queryType === QueryType.Map) {
        if (location) {
          const { text, sources: mapSources } = await getMapBasedResponse(prompt, location);
          responseText = text;
          sources = mapSources;
        } else {
          responseText = "I need your location to answer that. Please enable location services in your browser and refresh.";
        }
      } else if (queryType === QueryType.Search) {
        const { text, sources: searchSources } = await getSearchBasedResponse(prompt);
        responseText = text;
        sources = searchSources;
      } else {
        // Pass previous messages for context, excluding the initial greeting
        const chatHistory = messages.slice(1).map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
        }));
        responseText = await getChatResponse(prompt, chatHistory);
      }
    } catch (error) {
      console.error("Error fetching AI response:", error);
      responseText = "Sorry, I encountered an error. Please try again.";
    }

    const aiMessage: Message = {
      id: Date.now() + 1,
      text: responseText,
      sender: 'ai',
      sources: sources,
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsLoading(false);
  }, [location, messages]);

  if (isLocationLoading) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
            <LoadingIcon className="w-12 h-12" />
            <p className="ml-4 text-xl">Accessing your location...</p>
        </div>
    );
  }

  return (
    <main className="h-screen w-screen flex flex-col md:flex-row bg-gray-900 overflow-hidden">
      <div className="md:w-1/3 lg:w-2/5 h-1/3 md:h-full relative">
        <Map location={location} error={locationError} />
      </div>
      <div className="md:w-2/3 lg:w-3/5 h-2/3 md:h-full flex flex-col">
        <Chat messages={messages} isLoading={isLoading} onSendMessage={handleSendMessage} />
      </div>
    </main>
  );
};

export default App;
