import type { ProductGroup } from '@edem2000/amis.contracts';
import type { UpdateProductDto } from '@edem2000/amis.contracts/api/products/requests';

/**
 * Запрос правки товара с группой товара: в DTO бэкенда было productType, поля
 * с таким именем у товара нет и правка не доходила. Переименовано в
 * productGroup, ждёт релиза пакета.
 *
 * @blocked-by-contracts 0.1.14
 */
export type UpdateProductRequestDto = Omit<UpdateProductDto, 'productType'> & {
  productGroup?: ProductGroup;
};
