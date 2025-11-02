import "server-only";

const dictionaries = {
  en: () => import("./dictionaries/en.json").then((module) => module.default),
  de: () => import("./dictionaries/de.json").then((module) => module.default),
};

export type Locale = "en" | "de";

export const getDictionary = async (locale: Locale) => {
  return dictionaries[locale]();
};
