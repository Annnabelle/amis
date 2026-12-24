import type { Reference } from "entities/references/types";
import type { LanguageKey } from "shared/lib/utils";

/** Значение справочника для поля формы: id, а если его нет — алиас. */
export const getReferenceValue = (reference: Reference) =>
  reference.id ?? reference.alias;

export const getReferenceLabel = (reference: Reference, language: LanguageKey) =>
  reference.title[language] || reference.title.ru || reference.alias;

/**
 * Значение справочника по названию из карточки компании: у записей, заведённых
 * до перехода на идентификаторы, регион и район лежат одной строкой.
 */
export const resolveReferenceValue = (items: Reference[], value?: string) => {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) return undefined;

  const found = items.find((item) => {
    const candidates = [item.id, item.alias, item.title.ru, item.title.en, item.title.uz];

    return candidates.some((candidate) => candidate?.trim().toLowerCase() === normalized);
  });

  return found ? getReferenceValue(found) : undefined;
};
