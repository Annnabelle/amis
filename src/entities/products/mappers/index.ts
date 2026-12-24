import type { ProductResponseDto } from '@edem2000/amis.contracts/api/common/responses';
import type { CreateProductResponseDto, ProductPackageResponseDto } from '@edem2000/amis.contracts/api/products/responses';
import type { ProductGroup } from '@edem2000/amis.contracts';
import type { CreateProductDto } from '@edem2000/amis.contracts/api/products/requests';
import type { UpdateProductRequestDto } from 'entities/products/dtos';
import type { ProductFormValues, ProductPackage, Product } from "entities/products/types";
import type {ErrorDto} from "shared/types/dtos";


/**
 * Форма товара в запрос создания. icps остаётся в форме: классификацию
 * сервер выводит сам, в CreateProductDto такого поля нет. Компанию несёт
 * заголовок x-company-id.
 */
export function mapProductFormToCreateDto(form: ProductFormValues): CreateProductDto {
    return {
        name: form.name,
        shortName: form.shortName,
        description: form.description,
        gtin: {
            unit: form.gtin.unit,
            group: form.gtin.group,
            box_lv_1: form.gtin.box_lv_1,
            box_lv_2: form.gtin.box_lv_2,
        },
        productGroup: form.productGroup as ProductGroup,
        manufacturerCountry: form.manufacturerCountry,
        aggregationQuantity: Number(form.aggregationQuantity),
        expiration: Number(form.expiration),
        measurement: form.measurement && {
            unit: form.measurement.unit,
            amount: form.measurement.amount,
        },
        weight: form.weight && {
            net: form.weight.net,
            gross: form.weight.gross,
        },
        price: form.price,
        hsCode: form.hsCode,
    };
}

/** Форма товара в запрос правки: присылается только заполненное. */
export function mapProductFormToUpdateDto(form: Partial<ProductFormValues>): UpdateProductRequestDto {
    return {
        name: form.name,
        shortName: form.shortName,
        description: form.description,
        gtin: form.gtin && {
            unit: form.gtin.unit,
            group: form.gtin.group,
            box_lv_1: form.gtin.box_lv_1,
            box_lv_2: form.gtin.box_lv_2,
        },
        productGroup: form.productGroup as ProductGroup | undefined,
        manufacturerCountry: form.manufacturerCountry,
        aggregationQuantity: form.aggregationQuantity === undefined ? undefined : Number(form.aggregationQuantity),
        expiration: form.expiration === undefined ? undefined : Number(form.expiration),
        measurement: form.measurement && {
            unit: form.measurement.unit,
            amount: form.measurement.amount,
        },
        weight: form.weight && {
            net: form.weight.net,
            gross: form.weight.gross,
        },
        price: form.price,
        hsCode: form.hsCode,
    };
}

export const mapProductDtoToEntity = (dto: ProductResponseDto): Product => ({
  id: dto.id,
  name: dto.name,
  shortName: dto.shortName,
  description: dto.description ?? undefined,
  gtin: {
      unit: dto.gtin.unit,
      group: dto.gtin.group,
      box_lv_1: dto.gtin.box_lv_1,
      box_lv_2: dto.gtin.box_lv_2,
  },
    classification: dto.classification
      ? {
          icps: dto.classification.icps,
          name: dto.classification.name,
          source: dto.classification.source,
          resolvedAt: new Date(dto.classification.resolvedAt),
        }
      : null,
    brand: dto.brand,
    productGroup: dto.productGroup,
    packageTypes: dto.packageTypes,

    aggregationQuantity: dto.aggregationQuantity,
    expiration: dto.expiration,
    manufacturerCountry: dto.manufacturerCountry,

    measurement: dto.measurement &&{
        unit: dto.measurement.unit,
        amount: dto.measurement.amount
    },
    weight: dto.weight &&{
        net: dto.weight.net,
        gross: dto.weight.gross,
    },
    price: dto.price,
    companyId: dto.companyId,
});

export const mapProductPackageDtoToEntity = (dto: ProductPackageResponseDto): ProductPackage => ({
  code: dto.code,
  icps: dto.icps,
  type: dto.type,
  name: dto.name,
});

export function mapCreateProductResponseResponse(
    dto: CreateProductResponseDto
): { success: boolean; product?: ProductResponseDto; error?: ErrorDto } {
    // если dto содержит поле errorCode или errorMessage, считаем это ошибкой
    if ('errorCode' in dto || 'errorMessage' in dto) {
        return { success: false, error: dto as ErrorDto };
    }

    // иначе это успешный ответ с репортами
    return {
        success: dto.success,
        product: dto.product,
    };
}
