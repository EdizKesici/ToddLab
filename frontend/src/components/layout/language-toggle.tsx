"use client";

import { useI18n } from "@/lib/toddlab/i18n";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";

export function LanguageToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex items-center gap-1">
      <ToggleGroup
        type="single"
        value={lang}
        onValueChange={(v) => v && setLang(v as "en" | "fr")}
        aria-label="Language"
        className="gap-0.5"
      >
        <ToggleGroupItem
          value="en"
          aria-label="English"
          className="h-8 w-9 px-1 text-sm font-semibold"
        >
          EN
        </ToggleGroupItem>
        <ToggleGroupItem
          value="fr"
          aria-label="Français"
          className="h-8 w-9 px-1 text-sm font-semibold"
        >
          FR
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
