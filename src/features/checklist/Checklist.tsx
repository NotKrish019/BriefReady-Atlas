"use client";

import { ClientQuote } from "@/components/ui/ClientQuote";
import { CopyButton } from "@/components/ui/CopyButton";
import { EditableField } from "@/components/ui/EditableField";
import { Icon } from "@/components/ui/Icon";
import art from "@/components/ui/illustrations/checklist.webp";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { StickerCard } from "@/components/ui/StickerCard";
import { StickerTitle } from "@/components/ui/StickerTitle";
import type { ChecklistItem, Decision } from "@/shared/types";
import { checklistToText } from "./copy-text";
import { waitingText } from "./waiting-text";

export interface ChecklistProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  /** Names the answers a task waits for. Without them the card shows how many there are. */
  decisions?: Decision[];
}

const GROUPS = [
  { status: "start-now", title: "Start now", empty: "Nothing can start until your client answers.", color: "bg-confirmed-bold" },
  { status: "wait", title: "Wait", empty: "Nothing is waiting for an answer.", color: "bg-unclear-bold" },
] as const;

export function Checklist({ items, onChange, decisions = [] }: ChecklistProps) {
  const copyText = checklistToText(items);
  return (
    <ScreenFrame
      step="Start"
      title="What you can start today"
      intro="Tasks that depend on an open question wait for your client."
      illustration={art}
      icon="list"
      action={copyText !== "" && <CopyButton text={copyText} label="Copy checklist" />}
    >
      {items.length === 0 && (
        <p className="mx-auto max-w-md rounded-card border-[2.5px] border-foreground bg-surface p-5 text-center text-lg font-bold shadow-pop">
          Nothing is confirmed yet, so there is nothing safe to start.
        </p>
      )}
      <div className="grid items-start gap-8 @2xl:grid-cols-2">
        {items.length > 0 && GROUPS.map(({ status, title, empty, color }) => {
          const group = items.filter((item) => item.status === status);
          return (
            <div
              key={status}
              className="relative mt-3 rounded-card bg-background bg-[radial-gradient(var(--sky)_1.5px,transparent_1.6px)] bg-size-[18px_18px] p-4 pt-9 pb-5"
            >
              <StickerTitle color={color} className="absolute -top-4 left-4 text-xl">
                {title} <span className="ml-1">({group.length})</span>
              </StickerTitle>
              {group.length === 0 && <p className="rounded-xl bg-surface p-3 text-center">{empty}</p>}
              <ul className="space-y-4.5">
                {group.map((item, index) => (
                  <Reveal key={item.id} as="li" className="animate-deal">
                    <StickerCard
                      sticker={
                        status === "wait" ? (
                          <Icon name="hourglass" className="size-5 animate-flip" />
                        ) : (
                          <Icon name="play" className="size-5 animate-nudge fill-foreground!" />
                        )
                      }
                      color={color}
                    >
                      <EditableField
                        label={`${title} task ${index + 1}`}
                        value={item.task}
                        edited={item.editedByUser}
                        onChange={(task) =>
                          onChange(items.map((other) => (other === item ? { ...item, task, editedByUser: true } : other)))
                        }
                      >
                        <ClientQuote quote={item.quote} />
                        {item.waitingOn.length > 0 && (
                          <p className="mt-3 rounded-xl bg-unclear-soft px-3 py-2 font-bold">
                            {waitingText(item.waitingOn, decisions)}
                          </p>
                        )}
                      </EditableField>
                    </StickerCard>
                  </Reveal>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </ScreenFrame>
  );
}
