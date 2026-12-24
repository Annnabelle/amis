import type { OrderListQueryParams } from "@edem2000/amis.contracts/api/orders/requests";
import type { PackageType } from "shared/types/dtos";

/**
 * Запрос списка заказов с отбором по типу упаковки: страницы АИК и агрегации
 * берут только unit-партии. Поле добавлено в бэкенд и ждёт релиза пакета.
 *
 * @blocked-by-contracts 0.1.14
 */
export type OrderListQueryRequestDto = OrderListQueryParams & {
  packageType?: PackageType;
};
