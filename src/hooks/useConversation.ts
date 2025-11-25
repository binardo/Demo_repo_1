import { useState, useCallback, useRef } from 'react';
import { Persona, Message, AppMode } from '@/types';
import { CONFIG, getPersonaColor, PRESET_PERSONAS } from '@/config';
import { streamPersonaMessage, selectNextSpeaker } from '@/services/openai';

export function useConversation() {
  const [mode, setMode] = useState<AppMode>('setup');
  const [personas, setPersonas] = useState<Persona[]>(() => {
    const colors = PRESET_PERSONAS.slice(0, 2).map((_, i) => getPersonaColor(i, []));
    return PRESET_PERSONAS.slice(0, 2).map((preset, i) => ({
      id: `persona-${i}`,
      name: preset.name,
      profile: preset.profile,
      color: colors[i],
    }));
  });
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [remainingTurns, setRemainingTurns] = useState(CONFIG.maxTurnsPerRun);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSpeakerIdRef = useRef<string | null>(null);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const generateNextTurn = useCallback(async (
    currentPersonas: Persona[],
    currentMessages: Message[],
    currentPrompt: string,
    currentRemainingTurns: number
  ) => {
    if (currentRemainingTurns <= 0) {
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    try {
      // Select next speaker
      let nextSpeakerId: string;
      if (currentMessages.length === 0) {
        // First speaker is random
        nextSpeakerId = currentPersonas[Math.floor(Math.random() * currentPersonas.length)].id;
      } else {
        nextSpeakerId = await selectNextSpeaker(
          currentPersonas,
          currentMessages,
          lastSpeakerIdRef.current
        );
      }

      const nextPersona = currentPersonas.find(p => p.id === nextSpeakerId);
      if (!nextPersona) {
        throw new Error('Could not find next speaker');
      }

      lastSpeakerIdRef.current = nextSpeakerId;

      // Create placeholder message
      const messageId = `msg-${Date.now()}`;
      const newMessage: Message = {
        id: messageId,
        speakerType: 'persona',
        personaId: nextSpeakerId,
        content: '',
        timestamp: Date.now(),
        isStreaming: true,
      };

      setMessages(prev => [...prev, newMessage]);

      // Stream the response
      let fullContent = '';
      const stream = streamPersonaMessage(
        nextPersona,
        currentPersonas,
        currentMessages,
        currentPrompt,
        abortControllerRef.current.signal
      );

      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => 
          prev.map(m => 
            m.id === messageId 
              ? { ...m, content: fullContent }
              : m
          )
        );
      }

      // Mark message as complete
      setMessages(prev => 
        prev.map(m => 
          m.id === messageId 
            ? { ...m, isStreaming: false }
            : m
        )
      );

      const newRemainingTurns = currentRemainingTurns - 1;
      setRemainingTurns(newRemainingTurns);

      // Continue to next turn if we have turns remaining
      if (newRemainingTurns > 0) {
        // Get updated messages for next turn
        setMessages(prev => {
          const updatedMessages = prev.map(m => 
            m.id === messageId 
              ? { ...m, content: fullContent, isStreaming: false }
              : m
          );
          // Schedule next turn with updated messages
          setTimeout(() => {
            generateNextTurn(currentPersonas, updatedMessages, currentPrompt, newRemainingTurns);
          }, 500);
          return updatedMessages;
        });
      } else {
        setIsGenerating(false);
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        // Generation was cancelled, mark current message as complete
        setMessages(prev => 
          prev.map(m => m.isStreaming ? { ...m, isStreaming: false } : m)
        );
      } else {
        console.error('Error generating turn:', error);
      }
      setIsGenerating(false);
    }
  }, []);

  const startDiscussion = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setMode('conversation');
      setMessages([]);
      setRemainingTurns(CONFIG.maxTurnsPerRun);
      lastSpeakerIdRef.current = null;
      setIsTransitioning(false);
      
      // Start generating after transition
      setTimeout(() => {
        generateNextTurn(personas, [], prompt, CONFIG.maxTurnsPerRun);
      }, 300);
    }, 300);
  }, [personas, prompt, generateNextTurn]);

  const handleUserMessage = useCallback((content: string) => {
    // Cancel any ongoing generation
    cancelGeneration();

    // Add user message
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      speakerType: 'user',
      personaId: null,
      content,
      timestamp: Date.now(),
      isStreaming: false,
    };

    setMessages(prev => {
      const updatedMessages = [...prev.map(m => ({ ...m, isStreaming: false })), userMessage];
      
      // Reset turns and continue
      setRemainingTurns(CONFIG.maxTurnsPerRun);
      
      // Start next turn with user message included
      setTimeout(() => {
        generateNextTurn(personas, updatedMessages, prompt, CONFIG.maxTurnsPerRun);
      }, 300);
      
      return updatedMessages;
    });
  }, [personas, prompt, cancelGeneration, generateNextTurn]);

  const handleBackToSetup = useCallback(() => {
    cancelGeneration();
    setIsTransitioning(true);
    setTimeout(() => {
      setMode('setup');
      setIsTransitioning(false);
    }, 300);
  }, [cancelGeneration]);

  const handleNewConversation = useCallback(() => {
    cancelGeneration();
    setMessages([]);
    setRemainingTurns(CONFIG.maxTurnsPerRun);
    lastSpeakerIdRef.current = null;
    
    // Start fresh
    setTimeout(() => {
      generateNextTurn(personas, [], prompt, CONFIG.maxTurnsPerRun);
    }, 300);
  }, [personas, prompt, cancelGeneration, generateNextTurn]);

  const handleContinue = useCallback(() => {
    setRemainingTurns(CONFIG.maxTurnsPerRun);
    generateNextTurn(personas, messages, prompt, CONFIG.maxTurnsPerRun);
  }, [personas, messages, prompt, generateNextTurn]);

  return {
    mode,
    personas,
    prompt,
    messages,
    remainingTurns,
    isGenerating,
    isTransitioning,
    setPersonas,
    setPrompt,
    startDiscussion,
    handleUserMessage,
    handleBackToSetup,
    handleNewConversation,
    handleContinue,
  };
}
