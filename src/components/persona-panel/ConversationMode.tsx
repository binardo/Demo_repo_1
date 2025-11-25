import { useRef, useEffect, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ConversationHeader } from './ConversationHeader';
import { ChatMessage } from './ChatMessage';
import { UserInput } from './UserInput';
import { Message, Persona } from '@/types';
import { CONFIG } from '@/config';

interface ConversationModeProps {
  personas: Persona[];
  prompt: string;
  messages: Message[];
  remainingTurns: number;
  isGenerating: boolean;
  onBackToSetup: () => void;
  onNewConversation: () => void;
  onUserMessage: (content: string) => void;
  onContinue: () => void;
  isTransitioning?: boolean;
}

export function ConversationMode({
  personas,
  prompt,
  messages,
  remainingTurns,
  isGenerating,
  onBackToSetup,
  onNewConversation,
  onUserMessage,
  onContinue,
  isTransitioning = false,
}: ConversationModeProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 50;
    setAutoScroll(isAtBottom);
  };

  const getPersonaForMessage = (message: Message): Persona | undefined => {
    if (message.speakerType === 'user') return undefined;
    return personas.find(p => p.id === message.personaId);
  };

  const showContinueButton = remainingTurns === 0 && !isGenerating;

  return (
    <div 
      className={`flex flex-col h-full transition-all duration-500 ${
        isTransitioning ? 'opacity-0 translate-y-[20px]' : 'opacity-100 translate-y-0'
      }`}
    >
      <ConversationHeader
        personas={personas}
        prompt={prompt}
        onBackToSetup={onBackToSetup}
        onNewConversation={onNewConversation}
      />

      <ScrollArea 
        className="flex-1 p-4"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        <div className="max-w-4xl mx-auto space-y-4 pb-4">
          {messages.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>Starting discussion...</p>
            </div>
          )}
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              persona={getPersonaForMessage(message)}
            />
          ))}
          {showContinueButton && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                onClick={onContinue}
                className="gap-2"
              >
                Continue Discussion ({CONFIG.maxTurnsPerRun} more turns)
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>

      <UserInput
        onSend={onUserMessage}
        disabled={false}
      />
    </div>
  );
}
