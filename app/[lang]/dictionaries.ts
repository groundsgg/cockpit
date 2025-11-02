import "server-only";
import type { Locale } from "@/types";

const dictionaries = {
  en: () => import("./dictionaries/en.json").then((module) => module.default),
  de: () => import("./dictionaries/de.json").then((module) => module.default),
};

export type { Locale };

export const getDictionary = async (locale: Locale) => {
  return dictionaries[locale]();
};
