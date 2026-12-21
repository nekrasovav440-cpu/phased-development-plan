import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Participant } from "@/features/files/scenarioSchema";

export function ParticipantSelect({
  participants,
  value,
  onChange,
}: {
  participants: readonly Participant[];
  value: string;
  onChange: (participantId: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Участник" />
      </SelectTrigger>
      <SelectContent>
        {participants.map((participant) => (
          <SelectItem key={participant.id} value={participant.id}>
            {participant.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
