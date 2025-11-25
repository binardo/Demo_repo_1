import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface AddPersonaCardProps {
  onClick: () => void;
}

export function AddPersonaCard({ onClick }: AddPersonaCardProps) {
  return (
    <Card 
      className="flex flex-col items-center justify-center h-[50vh] min-h-80 w-24 border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-all duration-300 cursor-pointer hover:shadow-lg hover:scale-[1.02] bg-muted/20"
      onClick={onClick}
    >
      <Button
        variant="ghost"
        size="lg"
        className="flex flex-col gap-2 h-auto py-4"
      >
        <Plus className="h-8 w-8" />
        <span className="text-xs font-medium">Add</span>
      </Button>
    </Card>
  );
}
