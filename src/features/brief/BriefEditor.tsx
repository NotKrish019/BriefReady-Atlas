"use client";

import { ClientQuote } from "@/components/ui/ClientQuote";
import { CopyButton } from "@/components/ui/CopyButton";
import { EditableField } from "@/components/ui/EditableField";
import { Icon, type IconName } from "@/components/ui/Icon";
import art from "@/components/ui/illustrations/brief.webp";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { StickerCard } from "@/components/ui/StickerCard";
import { TO_BE_CONFIRMED } from "@/shared/limits";
import type { BriefField } from "@/shared/types";
import { briefToText, editField } from "./brief-text";
import { FilledBar } from "./FilledBar";

export interface BriefEditorProps {
  fields: BriefField[];
  onChange: (fields: BriefField[]) => void;
}

function lookOf(field: BriefField): { icon: IconName; color: string } {
  if (field.value === null) return { icon: "question", color: "bg-missing-bold" };
  if (field.editedByUser) return { icon: "pencil", color: "bg-edit-soft" };
  return { icon: "check", color: "bg-confirmed-bold" };
}

export function BriefEditor({ fields, onChange }: BriefEditorProps) {
  return (
    <ScreenFrame
      step="Start"
      title="Your brief so far"
      intro="Anything still open stays marked until your client answers."
      illustration={art}
      icon="document"
      action={fields.length > 0 && <CopyButton text={briefToText(fields)} label="Copy brief" />}
    >
      <FilledBar filled={fields.filter((field) => field.value !== null).length} total={fields.length} />
      <ul className="mt-8 grid items-start gap-4.5 @2xl:grid-cols-2 @2xl:gap-6 @5xl:grid-cols-3">
        {fields.map((field) => {
          const { icon, color } = lookOf(field);
          return (
            <Reveal key={field.id} as="li" className="animate-deal">
              <StickerCard
                sticker={<Icon key={icon} name={icon} className="size-5 animate-stamp" />}
                color={color}
                dashed={field.value === null}
              >
                <EditableField
                  label={field.label}
                  value={field.value ?? ""}
                  edited={field.editedByUser}
                  placeholder={TO_BE_CONFIRMED}
                  onChange={(text) =>
                    onChange(fields.map((other) => (other === field ? editField(field, text) : other)))
                  }
                >
                  {field.quote && <ClientQuote quote={field.quote} />}
                </EditableField>
              </StickerCard>
            </Reveal>
          );
        })}
      </ul>
    </ScreenFrame>
  );
}
