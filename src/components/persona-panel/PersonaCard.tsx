import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { Persona } from '@/types';
import { PRESET_PERSONAS } from '@/config';
import { generatePersonaProfile } from '@/services/openai';

interface PersonaCardProps {
  persona: Persona;
  onUpdate: (persona: Persona) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function PersonaCard({ persona, onUpdate, onRemove, canRemove }: PersonaCardProps) {
  const [open, setOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [inputValue, setInputValue] = useState(persona.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(persona.name);
  }, [persona.name]);

  const handleSelectPreset = (presetName: string) => {
    const preset = PRESET_PERSONAS.find(p => p.name === presetName);
    if (preset) {
      onUpdate({ ...persona, name: preset.name, profile: preset.profile });
    }
    setOpen(false);
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    onUpdate({ ...persona, name: value });
  };

  const handleGenerateProfile = async () => {
    if (!persona.name.trim()) return;
    
    const preset = PRESET_PERSONAS.find(p => p.name.toLowerCase() === persona.name.toLowerCase());
    if (preset) {
      onUpdate({ ...persona, profile: preset.profile });
      return;
    }

    setIsGenerating(true);
    try {
      const profile = await generatePersonaProfile(persona.name);
      onUpdate({ ...persona, profile });
    } catch (error) {
      console.error('Failed to generate profile:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...persona, profile: e.target.value });
  };

  return (
    <Card 
      className="relative flex flex-col p-4 h-[50vh] min-h-80 transition-all duration-300 hover:shadow-lg"
      style={{ borderColor: persona.color, borderWidth: '2px' }}
    >
      {canRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 h-8 w-8 opacity-60 hover:opacity-100 transition-opacity"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      <div className="flex gap-2 mb-3">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="flex-1 justify-between font-medium"
              style={{ borderColor: persona.color }}
            >
              {persona.name || 'Select or type persona...'}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-0" align="start">
            <Command>
              <CommandInput 
                placeholder="Search or type name..." 
                value={inputValue}
                onValueChange={handleInputChange}
                ref={inputRef}
              />
              <CommandList>
                <CommandEmpty>
                  <span className="text-sm text-muted-foreground">
                    Press enter to use "{inputValue}"
                  </span>
                </CommandEmpty>
                <CommandGroup heading="Presets">
                  {PRESET_PERSONAS.map((preset) => (
                    <CommandItem
                      key={preset.name}
                      value={preset.name}
                      onSelect={() => handleSelectPreset(preset.name)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          persona.name === preset.name ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {preset.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <Button
          variant="outline"
          size="icon"
          onClick={handleGenerateProfile}
          disabled={!persona.name.trim() || isGenerating}
          className="shrink-0 transition-all hover:scale-105"
          style={{ borderColor: persona.color }}
          title="Generate profile"
        >
          {isGenerating ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div 
        className="w-full h-1 rounded-full mb-3"
        style={{ backgroundColor: persona.color }}
      />

      <Textarea
        placeholder="Persona profile will appear here. Click the sparkle button to generate, or write your own..."
        value={persona.profile}
        onChange={handleProfileChange}
        className="flex-1 resize-none text-sm"
        style={{ borderColor: persona.color }}
      />
    </Card>
  );
}
