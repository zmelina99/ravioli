import { useId } from "react";
import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/atoms/select";

type SelectFieldProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** "inline" shows an underlined value that reads as editable text instead of a boxed control. */
  variant?: "boxed" | "inline";
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  menuAlign?: "start" | "end";
  menuClassName?: string;
};

const INLINE_TRIGGER = cn(
  "cursor-pointer gap-1.5 rounded-[6px] border-0 bg-transparent px-1.5 py-1 font-medium shadow-none",
  "transition-colors duration-150 hover:bg-hover data-[state=open]:bg-hover",
  "focus-visible:ring-2 focus-visible:ring-primary/60 data-[size=sm]:h-auto data-[size=sm]:min-h-8",
  // Dashed underline under the value only; it fades out on hover and while open.
  "*:data-[slot=select-value]:underline *:data-[slot=select-value]:decoration-muted-foreground/60",
  "*:data-[slot=select-value]:decoration-dashed *:data-[slot=select-value]:decoration-1",
  "*:data-[slot=select-value]:underline-offset-4 *:data-[slot=select-value]:transition-colors",
  "hover:*:data-[slot=select-value]:decoration-transparent data-[state=open]:*:data-[slot=select-value]:decoration-transparent",
  "[&>svg]:size-3.5 [&>svg]:text-muted-foreground [&>svg]:opacity-100 [&>svg]:transition-[color,rotate] [&>svg]:duration-150",
  "hover:[&>svg]:text-foreground data-[state=open]:[&>svg]:rotate-180",
);

const INLINE_MENU =
  "rounded-[8px] border-[#e5e5e5] shadow-[0_4px_12px_rgb(0_0_0/0.08)] data-[side=bottom]:translate-y-0 data-[side=top]:translate-y-0";

const INLINE_ITEM = cn(
  "min-h-9 cursor-pointer rounded-[6px] pr-8 pl-2.5 font-normal",
  "focus:bg-hover focus:text-foreground data-[state=checked]:bg-hover data-[state=checked]:font-medium",
  "[&_svg]:size-3.5",
);

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "boxed",
  hideLabel = false,
  menuAlign,
  menuClassName,
}: SelectFieldProps<T>) {
  const id = useId();
  const inline = variant === "inline";

  return (
    <div className={cn("flex", inline ? "items-center gap-1" : "min-w-32 flex-col gap-1")}>
      <label
        htmlFor={id}
        className={cn("text-muted-foreground", inline ? "text-[13px]" : "text-xs", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} size="sm" className={inline ? INLINE_TRIGGER : "w-full bg-card"}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align={menuAlign}
          sideOffset={inline ? 6 : undefined}
          className={cn(inline && INLINE_MENU, menuClassName)}
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className={inline ? INLINE_ITEM : undefined}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
