import type { Dayjs } from "dayjs";
import type { DeliveryRouteResponseDto } from '@edem2000/amis.contracts/api/common/responses';
import type { CreateDeliveryRouteResponseDto } from '@edem2000/amis.contracts/api/delivery-routes/responses';
import type { CreateDeliveryRouteDto } from '@edem2000/amis.contracts/api/delivery-routes/requests';
import type { ErrorDto } from "shared/types/dtos";
import type { DeliveryRoute } from "entities/deliveryRoutes/types";

const toDate = (value: string | Date | undefined): Date | undefined => {
  if (!value) return undefined;
  return value instanceof Date ? value : new Date(value);
};

const toDateString = (value: string | Date | Dayjs | undefined): string | undefined => {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof (value as Dayjs).toISOString === "function") {
    return (value as Dayjs).toISOString();
  }
  return undefined;
};

export const mapDeliveryRouteDtoToEntity = (
  dto: DeliveryRouteResponseDto
): DeliveryRoute => ({
  id: dto.id,
  companyId: dto.companyId,
  routeNumber: dto.routeNumber,
  status: dto.status,
  schedule: {
    routeDate: toDate(dto.schedule.routeDate) ?? new Date(),
  },
  vehicle: {
    vehicleId: dto.vehicle.vehicleId,
    name: dto.vehicle.name,
    plateNumber: dto.vehicle.plateNumber,
  },
  crew: dto.crew
    ? {
        driverId: dto.crew.driverId,
        driverName: dto.crew.driverName,
        agentId: dto.crew.agentId,
        agentName: dto.crew.agentName,
      }
    : undefined,
  products: dto.products.map((product) => ({
    id: product.id,
    name: product.name,
    shortName: product.shortName,
    quantities: {
      plannedQuantity: product.quantities.plannedQuantity,
      loadedQuantity: product.quantities.loadedQuantity,
      deliveredQuantity: product.quantities.deliveredQuantity,
      returnedQuantity: product.quantities.returnedQuantity,
    },
  })),
  totals: {
    taskCount: dto.totals.taskCount,
    plannedQuantity: dto.totals.plannedQuantity,
    loadedQuantity: dto.totals.loadedQuantity,
    deliveredQuantity: dto.totals.deliveredQuantity,
    returnedQuantity: dto.totals.returnedQuantity,
  },
  timestamps: {
    registeredAt: toDate(dto.timestamps.registeredAt) ?? new Date(),
    loadingStartedAt: toDate(dto.timestamps.loadingStartedAt),
    loadingCompletedAt: toDate(dto.timestamps.loadingCompletedAt),
    departedAt: toDate(dto.timestamps.departedAt),
    returnStartedAt: toDate(dto.timestamps.returnStartedAt),
    returnCompletedAt: toDate(dto.timestamps.returnCompletedAt),
    closedAt: toDate(dto.timestamps.closedAt),
  },
  comment: dto.comment,
  createdBy: dto.createdBy,
  updatedBy: dto.updatedBy,
  createdAt: toDate(dto.createdAt) ?? new Date(),
  updatedAt: toDate(dto.updatedAt) ?? new Date(),
});

export const mapDeliveryRoutesDtoToEntities = (
  dtos: DeliveryRouteResponseDto[]
): DeliveryRoute[] => dtos.map(mapDeliveryRouteDtoToEntity);

export const mapCreateDeliveryRouteResponseDtoToEntity = (
  dto: CreateDeliveryRouteResponseDto
): { success: boolean; deliveryRoute?: DeliveryRoute; error?: ErrorDto } => {
  if ("errorCode" in dto) {
    return { success: false, error: dto };
  }

  if (!dto.success || !("deliveryRoute" in dto)) {
    return {
      success: false,
      error: {
        success: false,
        errorCode: 100,
        errorMessage: {
          ru: "Неизвестный формат ответа сервера",
          en: "Unknown server response format",
          uz: "Server javobining noma'lum formati",
        },
      },
    };
  }

  return {
    success: dto.success,
    deliveryRoute: mapDeliveryRouteDtoToEntity(dto.deliveryRoute),
  };
};

export type DeliveryRouteFormValues = {
  companyId?: string;
  schedule: {
    routeDate: string | Date | Dayjs;
  };
  vehicle: {
    vehicleId?: string;
    name: string;
    plateNumber?: string;
  };
  crew?: {
    driverId?: string;
    driverName?: string;
    agentId?: string;
    agentName?: string;
  };
  comment?: string;
  salesOrderIds?: string[];
};

export class DeliveryRouteContractError extends Error {}

/**
 * Форма рейса в запрос создания. Машина и экипаж в контракте обязательны
 * целиком, поэтому незаполненный состав — отказ до запроса, а не 400 с
 * сервера. Компанию несёт заголовок x-company-id.
 */
export const mapDeliveryRouteFormToCreateDto = (
  values: DeliveryRouteFormValues
): CreateDeliveryRouteDto => {
  const routeDate = toDateString(values.schedule?.routeDate);
  const vehicleId = values.vehicle?.vehicleId;
  const vehicleName = values.vehicle?.name?.trim();
  const plateNumber = values.vehicle?.plateNumber?.trim();
  const driverId = values.crew?.driverId;
  const driverName = values.crew?.driverName?.trim();
  const agentId = values.crew?.agentId;
  const agentName = values.crew?.agentName?.trim();

  if (!vehicleId || !vehicleName || !plateNumber) {
    throw new DeliveryRouteContractError("vehicle");
  }

  if (!driverId || !driverName || !agentId || !agentName) {
    throw new DeliveryRouteContractError("crew");
  }

  return {
    schedule: {
      routeDate: routeDate ?? new Date().toISOString(),
    },
    vehicle: {
      vehicleId,
      name: vehicleName,
      plateNumber,
    },
    crew: {
      driverId,
      driverName,
      agentId,
      agentName,
    },
    comment: values.comment?.trim() || undefined,
    salesOrders: values.salesOrderIds?.length
      ? values.salesOrderIds.map((id) => ({ salesOrderId: id }))
      : [],
  };
};
