"use client";

import { Search } from "lucide-react";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

import { Input } from "@components/ui/Input";
import { stepIndex } from "@utils/list-navigation";

import { comboEmpty, comboHint, comboIcon, comboInput, comboLabel, comboList, comboOption, comboRoot } from "./styles";
import type { SearchComboboxOption, SearchComboboxPickSource, SearchComboboxProps } from "./types";

export function SearchCombobox({
  inputRef,
  label,
  placeholder,
  selected,
  options,
  query,
  onQueryChange,
  onPick,
  emptyText,
  loading = false,
  wholeLabels = false,
}: SearchComboboxProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(0);
  const showing = open && (options.length > 0 || (query.trim().length > 0 && !loading && emptyText !== undefined));

  const pick = (option: SearchComboboxOption, source: SearchComboboxPickSource) => {
    onPick(option, source);
    onQueryChange("");
    setTyping(false);
    setActive(0);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => stepIndex(current, step, options.length));
      return;
    }
    const option = options[active];
    if (event.key === "Enter" && showing && option) {
      event.preventDefault();
      pick(option, "keyboard");
    }
  };

  return (
    <div className={comboRoot()}>
      <Search className={comboIcon()} aria-hidden />
      <Input
        ref={inputRef}
        role="combobox"
        autoComplete="off"
        aria-label={label}
        aria-expanded={showing}
        aria-controls={listId}
        aria-activedescendant={showing && options[active] ? `${listId}-${active}` : undefined}
        placeholder={placeholder}
        className={comboInput()}
        value={typing ? query : (selected ?? query)}
        onChange={(event) => {
          onQueryChange(event.target.value);
          setTyping(true);
          setActive(0);
          setOpen(true);
        }}
        onFocus={(event) => {
          event.currentTarget.select();
          setOpen(true);
        }}
        onBlur={() => {
          if (selected !== undefined) onQueryChange("");
          setTyping(false);
          setOpen(false);
        }}
        onKeyDown={onKeyDown}
      />
      <div id={listId} role="listbox" aria-label={label} hidden={!showing} className={comboList()}>
        {options.map((option, index) => (
          <button
            key={option.value}
            id={`${listId}-${index}`}
            type="button"
            role="option"
            aria-selected={index === active}
            tabIndex={-1}
            className={comboOption({ active: index === active })}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(index)}
            onClick={() => pick(option, "pointer")}
          >
            <span className={comboLabel({ whole: wholeLabels })}>{option.label}</span>
            {option.hint ? <span className={comboHint()}>{option.hint}</span> : null}
          </button>
        ))}
        {options.length === 0 ? <span className={comboEmpty()}>{emptyText}</span> : null}
      </div>
    </div>
  );
}
