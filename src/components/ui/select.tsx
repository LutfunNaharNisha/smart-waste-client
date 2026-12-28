"use client";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropdownProps {
  value?: string | null;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

/**
 * Stylish dropdown replacing native <select> everywhere.
 * Motion answers the action: the panel grows out of the trigger
 * (fade + slight zoom + slide from its side) and the chevron turns.
 * Fully keyboard/ARIA accessible via Radix; respects reduced-motion.
 */
export function Dropdown({ value, onChange, options, placeholder, disabled, className, id, ariaLabel }: DropdownProps) {
  const current = value && value !== "" ? value : undefined;
  return (
    <SelectPrimitive.Root value={current} onValueChange={onChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "group flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-input bg-white px-3.5 text-left text-sm font-medium text-forest-950 shadow-sm transition hover:border-forest-300 hover:bg-forest-50 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
          className
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} className="truncate" />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "relative z-[90] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-border bg-card text-forest-950 shadow-lift",
            "data-[state=open]:motion-safe:animate-in data-[state=closed]:motion-safe:animate-out",
            "data-[state=closed]:motion-safe:fade-out-0 data-[state=open]:motion-safe:fade-in-0",
            "data-[state=closed]:motion-safe:zoom-out-95 data-[state=open]:motion-safe:zoom-in-95",
            "data-[side=bottom]:motion-safe:slide-in-from-top-1 data-[side=left]:motion-safe:slide-in-from-right-1",
            "data-[side=right]:motion-safe:slide-in-from-left-1 data-[side=top]:motion-safe:slide-in-from-bottom-1"
          )}
        >
          <SelectPrimitive.Viewport className="max-h-72 overflow-y-auto p-1.5">
            {options.length === 0 ? (
              <SelectPrimitive.Item value="__none" disabled className="relative flex cursor-default select-none items-center rounded-xl px-3 py-2.5 text-sm text-muted-foreground">
                <span>No options available</span>
              </SelectPrimitive.Item>
            ) : (
              options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    "relative flex cursor-pointer select-none items-center gap-2 rounded-xl py-2.5 pl-3 pr-9 text-sm font-medium outline-none transition-colors",
                    "data-[highlighted]:bg-forest-50 data-[highlighted]:text-forest-950",
                    "data-[state=checked]:font-bold data-[state=checked]:text-forest-800 dark:data-[state=checked]:text-lime",
                    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  )}
                >
                  {/* ItemText is required: Radix mirrors this text into the trigger's Value */}
                  <SelectPrimitive.ItemText className="truncate">{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-2.5 grid size-4 place-items-center text-leaf">
                    <Check className="size-4" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))
            )}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
