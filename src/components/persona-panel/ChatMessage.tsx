import { cn } from '@/lib/utils';
import { Message, Persona } from '@/types';
import { Spinner } from '@/components/ui/spinner';

interface ChatMessageProps {
  message: Message;
  persona?: Persona;
}

export function ChatMessage({ message, persona }: ChatMessageProps) {
  const isUser = message.speakerType === 'user';
  const color = persona?.color || '#6B7280';
  const name = isUser ? 'You' : persona?.name || 'Unknown';

  return (
    <div
      className={cn(
        'flex flex-col gap-1 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300',
        isUser ? 'ml-auto items-end' : 'mr-auto items-start'
      )}
    >
      <span 
        className="text-sm font-semibold px-2"
        style={{ color }}
      >
        {name}
      </span>
      <div
        className={cn(
          'rounded-2xl px-4 py-3 shadow-sm',
          isUser 
            ? 'bg-primary text-primary-foreground rounded-br-md' 
            : 'bg-muted rounded-bl-md'
        )}
        style={!isUser ? { borderLeft: `3px solid ${color}` } : undefined}
      >
        {message.isStreaming && !message.content ? (
          <div className="flex items-center gap-2">
            <Spinner className="h-4 w-4" />
            <span className="text-sm text-muted-foreground">Thinking...</span>
          </div>
        ) : (
          <p className="text-sm whitespace-pre-wrap leading-relaxed">
            {message.content}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse" />
            )}
          </p>
        )}
      </div>
    </div>
  );
}
