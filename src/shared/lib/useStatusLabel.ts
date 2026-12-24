import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  getStatusLabelKey,
  hasStatusInCatalog,
  LifecycleScope,
  type StatusEntity,
} from "shared/config/statusCatalog";

/**
 * Тип берётся у i18next, а не описывается здесь: своя сигнатура с
 * необязательными опциями перестала совпадать с t структурно.
 */
type TranslateFn = TFunction;

/**
 * Не-хуковая версия: нужна в фабриках колонок таблиц, куда `t` приходит
 * аргументом и хук вызвать негде.
 */
export const getStatusLabel = (
  t: TranslateFn,
  entity: StatusEntity | undefined,
  scope: LifecycleScope | undefined,
  status?: string | null,
  fallbackLabel?: string | null
): string => {
  const resolvedScope = scope ?? LifecycleScope.Internal;

  if (entity && hasStatusInCatalog(entity, resolvedScope, status)) {
    return t(getStatusLabelKey(entity, resolvedScope, status as string));
  }

  return fallbackLabel || status || "-";
};

/**
 * Подпись статуса из единого каталога. Если кода в каталоге ещё нет —
 * отдаём запасной текст (например toLabel из lifecycle) либо сам код,
 * но никогда не ключ i18n.
 */
export const useStatusLabel = (
  entity: StatusEntity | undefined,
  scope: LifecycleScope | undefined,
  status?: string | null,
  fallbackLabel?: string | null
): string => {
  const { t } = useTranslation();

  return getStatusLabel(t, entity, scope, status, fallbackLabel);
};
