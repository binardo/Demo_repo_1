import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PersonaCard } from './PersonaCard';
import { AddPersonaCard } from './AddPersonaCard';
import { Persona } from '@/types';
import { getPersonaColor } from '@/config';

interface SetupModeProps {
  personas: Persona[];
  prompt: string;
  onPersonasChange: (personas: Persona[]) => void;
  onPromptChange: (prompt: string) => void;
  onStartDiscussion: () => void;
  isTransitioning?: boolean;
}

export function SetupMode({
  personas,
  prompt,
  onPersonasChange,
  onPromptChange,
  onStartDiscussion,
  isTransitioning = false,
}: SetupModeProps) {
  const canStart = 
    personas.length >= 2 &&
    personas.every(p => p.name.trim() && p.profile.trim()) &&
    prompt.trim();

  const handleAddPersona = () => {
    const usedColors = personas.map(p => p.color);
    const newColor = getPersonaColor(personas.length, usedColors);
    const newPersona: Persona = {
      id: `persona-${Date.now()}`,
      name: '',
      profile: '',
      color: newColor,
    };
    onPersonasChange([...personas, newPersona]);
  };

  const handleUpdatePersona = (index: number, updated: Persona) => {
    const newPersonas = [...personas];
    newPersonas[index] = updated;
    onPersonasChange(newPersonas);
  };

  const handleRemovePersona = (index: number) => {
    if (personas.length <= 2) return;
    const newPersonas = personas.filter((_, i) => i !== index);
    onPersonasChange(newPersonas);
  };

  return (
    <div 
      className={`flex flex-col h-full transition-all duration-500 ${
        isTransitioning ? 'opacity-0 translate-y-[-20px]' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex-1 overflow-auto p-6">
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Persona Panel
        </h1>
        <p className="text-muted-foreground mb-6">
          Configure your personas and start a multi-perspective discussion
        </p>

        <div className="flex gap-4 flex-wrap mb-8">
          {personas.map((persona, index) => (
            <div key={persona.id} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)]">
              <PersonaCard
                persona={persona}
                onUpdate={(updated) => handleUpdatePersona(index, updated)}
                onRemove={() => handleRemovePersona(index)}
                canRemove={personas.length > 2}
              />
            </div>
          ))}
          <div className="flex items-stretch">
            <AddPersonaCard onClick={handleAddPersona} />
          </div>
        </div>

        <div className="space-y-3">
          <Label htmlFor="prompt" className="text-lg font-semibold">
            Discussion Topic
          </Label>
          <Textarea
            id="prompt"
            placeholder="What question or topic do you want them to discuss?"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            className="min-h-32 text-base"
          />
        </div>
      </div>

      <div className="border-t bg-background/80 backdrop-blur-sm p-4 sticky bottom-0">
        <Button
          size="lg"
          className="w-full sm:w-auto min-w-48 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
          disabled={!canStart}
          onClick={onStartDiscussion}
        >
          Start Discussion
        </Button>
        {!canStart && (
          <p className="text-sm text-muted-foreground mt-2">
            {personas.length < 2 
              ? 'Add at least 2 personas to start'
              : !personas.every(p => p.name.trim() && p.profile.trim())
              ? 'Fill in all persona names and profiles'
              : 'Enter a discussion topic'}
          </p>
        )}
      </div>
    </div>
  );
}
