import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Persona } from '@/types';

interface ConversationHeaderProps {
  personas: Persona[];
  prompt: string;
  onBackToSetup: () => void;
  onNewConversation: () => void;
}

export function ConversationHeader({
  personas,
  prompt,
  onBackToSetup,
  onNewConversation,
}: ConversationHeaderProps) {
  const truncatedPrompt = prompt.length > 100 ? prompt.slice(0, 100) + '...' : prompt;

  return (
    <div className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-10 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackToSetup}
            className="gap-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Setup
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onNewConversation}
            className="gap-1"
          >
            <RotateCcw className="h-4 w-4" />
            New
          </Button>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {personas.map((persona) => (
            <Badge
              key={persona.id}
              variant="outline"
              className="font-medium transition-all hover:scale-105"
              style={{ 
                borderColor: persona.color,
                color: persona.color,
                backgroundColor: `${persona.color}10`,
              }}
            >
              {persona.name}
            </Badge>
          ))}
        </div>
      </div>
      
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-sm text-muted-foreground line-clamp-2 cursor-help">
              <span className="font-medium text-foreground">Topic: </span>
              {truncatedPrompt}
            </p>
          </TooltipTrigger>
          {prompt.length > 100 && (
            <TooltipContent side="bottom" className="max-w-md">
              <p className="text-sm">{prompt}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
