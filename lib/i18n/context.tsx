"use client";

import * as React from "react";
import type { Locale } from "@/types";

type I18nContextValue<TDict = unknown> = {
  locale: Locale;
  dict: TDict;
};

const I18nContext = React.createContext<I18nContextValue | null>(null);

type I18nProviderProps<TDict> = {
  locale: Locale;
  dict: TDict;
  children: React.ReactNode;
};

export function I18nProvider<TDict>({
  locale,
  dict,
  children,
}: I18nProviderProps<TDict>) {
  return (
    <I18nContext.Provider value={{ locale, dict } as I18nContextValue<TDict>}>
      {children}
    </I18nContext.Provider>
  );
}

export function useLocale(): Locale {
  const ctx = React.useContext(I18nContext);
  if (!ctx) {
    throw new Error("useLocale must be used within I18nProvider");
  }
  return ctx.locale;
}

export function useDict<TDict = any>(): TDict {
  const ctx = React.useContext(I18nContext) as I18nContextValue<TDict> | null;
  if (!ctx) {
    throw new Error("useDict must be used within I18nProvider");
  }
  return ctx.dict as TDict;
}
