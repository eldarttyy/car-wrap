"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ComboboxMatch {
  option: string;
  /** Start index of the matched portion within the option (for highlighting). */
  start: number;
  length: number;
}

/**
 * Prefix matches win outright; substring matches are only a fallback when no
 * option starts with the query ("benz" still finds "Mercedes-Benz").
 */
function filterOptions(options: string[], query: string): ComboboxMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) return options.map((option) => ({ option, start: 0, length: 0 }));
  const prefixHits: ComboboxMatch[] = [];
  const substringHits: ComboboxMatch[] = [];
  for (const option of options) {
    const lower = option.toLowerCase();
    if (lower.startsWith(q)) {
      prefixHits.push({ option, start: 0, length: q.length });
    } else {
      const at = lower.indexOf(q);
      if (at !== -1) substringHits.push({ option, start: at, length: q.length });
    }
  }
  return prefixHits.length > 0 ? prefixHits : substringHits;
}

export interface ComboboxProps {
  id: string;
  name: string;
  options: string[];
  value: string;
  onValueChange: (value: string) => void;
  /** Fires only when an option is picked from the list (not on free typing). */
  onSelect?: (option: string) => void;
  noResultsLabel: string;
  placeholder?: string;
  required?: boolean;
  variant?: "default" | "error";
}

/**
 * Searchable autocomplete over a flat option list. Free text is always
 * allowed — the underlying input posts whatever the user typed — but matching
 * options are suggested as they type.
 */
export function Combobox({
  id,
  name,
  options,
  value,
  onValueChange,
  onSelect,
  noResultsLabel,
  placeholder,
  required,
  variant,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const matches = useMemo(() => filterOptions(options, value), [options, value]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [value, options]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const optionId = (index: number) => `${listboxId}-option-${index}`;

  const select = (option: string) => {
    onValueChange(option);
    onSelect?.(option);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActiveIndex((i) => Math.min(matches.length - 1, i + 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(-1, i - 1));
      return;
    }
    if (e.key === "Enter" && open && activeIndex >= 0 && matches[activeIndex]) {
      // Swallow Enter only while an option is highlighted so the form still
      // submits normally once the dropdown is closed.
      e.preventDefault();
      select(matches[activeIndex].option);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        name={name}
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        autoComplete="off"
        spellCheck={false}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onValueChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={inputVariants({ variant })}
      />
      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="combobox-list absolute left-0 right-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-lg border border-border bg-surface-raised py-1 shadow-lg"
        >
          {matches.length === 0 ? (
            <li className="px-4 py-2.5 text-sm text-foreground-muted">{noResultsLabel}</li>
          ) : (
            matches.map((match, index) => (
              <li
                key={match.option}
                id={optionId(index)}
                data-index={index}
                role="option"
                aria-selected={index === activeIndex}
                // preventDefault keeps focus in the input so blur/outside-click
                // handling doesn't race the selection click.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(match.option)}
                onMouseMove={() => setActiveIndex(index)}
                className={cn(
                  "cursor-pointer px-4 py-2.5 text-base text-foreground-muted",
                  // bg-foreground/10 reads lighter on the dark theme and darker
                  // on light — bg-surface would invert on one of them.
                  index === activeIndex && "bg-foreground/10 text-foreground",
                )}
              >
                {match.length === 0 ? (
                  match.option
                ) : (
                  <>
                    {match.option.slice(0, match.start)}
                    <span className="font-semibold text-foreground">
                      {match.option.slice(match.start, match.start + match.length)}
                    </span>
                    {match.option.slice(match.start + match.length)}
                  </>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
