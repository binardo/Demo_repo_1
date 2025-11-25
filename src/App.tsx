import { SetupMode } from '@/components/persona-panel/SetupMode';
import { ConversationMode } from '@/components/persona-panel/ConversationMode';
import { useConversation } from '@/hooks/useConversation';
import { Toaster } from '@/components/ui/sonner';

function App() {
  const {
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
  } = useConversation();

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-background via-background to-muted/30">
      {mode === 'setup' ? (
        <SetupMode
          personas={personas}
          prompt={prompt}
          onPersonasChange={setPersonas}
          onPromptChange={setPrompt}
          onStartDiscussion={startDiscussion}
          isTransitioning={isTransitioning}
        />
      ) : (
        <ConversationMode
          personas={personas}
          prompt={prompt}
          messages={messages}
          remainingTurns={remainingTurns}
          isGenerating={isGenerating}
          onBackToSetup={handleBackToSetup}
          onNewConversation={handleNewConversation}
          onUserMessage={handleUserMessage}
          onContinue={handleContinue}
          isTransitioning={isTransitioning}
        />
      )}
      <Toaster />
    </div>
  );
}

export default App
