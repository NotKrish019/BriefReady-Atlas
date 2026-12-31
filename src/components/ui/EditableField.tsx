"use client";

import { useId, type ReactNode } from "react";
import { buzz } from "./haptics";

export interface EditableFieldProps {
  label: string;
  value: string;
  onChange: (text: string) => void;
  /** Marks the text as the freelancer's own, not the client's. */
  edited?: boolean;
  /** Shown while the box is empty. */
  placeholder?: string;
  /** Sits beside the label. */
  badge?: ReactNode;
  /** Sits under the box, for example the client's quote. */
  children?: ReactNode;
}

export function EditableField({ label, value, onChange, edited = false, placeholder, badge, children }: EditableFieldProps) {
  const id = useId();
  const look = edited
    ? "border-edit bg-edit-soft text-edit"
    : value === "" && placeholder
      ? "border-dashed focus:border-solid"
      : "";
  return (
    <div>
      <div className="mb-2 flex min-h-7 flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-lg leading-tight font-bold">{label}</label>
        <span id={`${id}-tags`} className="flex gap-2">
          {badge}
          {edited && (
            <span className="animate-stamp rounded-lg border-[1.5px] border-edit bg-edit-soft px-2 py-0.5 text-sm font-bold text-edit">
              Your edit
            </span>
          )}
        </span>
      </div>
      <div className="grow-with-text font-semibold" data-text={value || placeholder}>
        <textarea
          id={id}
          rows={1}
          value={value}
          placeholder={placeholder}
          aria-describedby={`${id}-tags ${id}-note`}
          onFocus={(event) => {
            buzz("select");
            // Browsers skip scroll-mb-32 here, which would leave the box behind the sticky button.
            event.currentTarget.scrollIntoView({ block: "nearest" });
          }}
          onChange={(event) => onChange(event.target.value)}
          className={`scroll-mt-6 scroll-mb-32 resize-none overflow-hidden transition-colors placeholder:text-muted placeholder:opacity-100 ${look}`}
        />
      </div>
      <div id={`${id}-note`} className="mt-2 empty:hidden">{children}</div>
    </div>
  );
}
