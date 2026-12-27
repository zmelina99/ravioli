import { useId, useState, type FormEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Spinner } from "@/components/atoms/spinner";

type InstructionFormProps = {
  pending: boolean;
  /** Resolves to true when the instruction was applied. */
  onSubmit: (instruction: string) => Promise<boolean>;
};

export function InstructionForm({ pending, onSubmit }: InstructionFormProps) {
  const id = useId();
  const [instruction, setInstruction] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const submitted = instruction.trim();
    if (!submitted || pending) return;
    if (await onSubmit(submitted)) setInstruction("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Describe a change
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={instruction}
          maxLength={500}
          placeholder="Try “Lower German to B1”"
          onChange={(event) => setInstruction(event.target.value)}
          className="bg-card placeholder:text-sm"
        />
        <Button type="submit" size="icon" aria-label="Apply instruction" disabled={pending || !instruction.trim()}>
          <ArrowUp aria-hidden="true" />
        </Button>
      </div>
      {pending && <Spinner label="Interpreting…" />}
    </form>
  );
}
