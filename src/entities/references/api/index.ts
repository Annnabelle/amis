import type { GetDistrictReferencesQueryDto } from "@edem2000/amis.contracts/api/reference/requests";
import type {
  GetDistrictReferencesResponseDto,
  GetReferenceByTypeResponseDto,
  GetRegionReferencesResponseDto,
} from "@edem2000/amis.contracts/api/reference-book/responses";
import {
  mapAddressReferenceDtoToReference,
  mapReferenceDtoToReference,
} from "entities/references/mappers";
import type { Reference, ReferenceBookType } from "entities/references/types";
import { baseApi, request, type SuccessOf } from "shared/api";
import { endpointAccessMap } from "shared/config/endpointAccessMap";

/**
 * Справочники меняются редко, поэтому записи живут в кеше дольше обычного.
 * Открытие страницы всё равно их перечитывает (refetchOnMountOrArgChange),
 * но список рисуется сразу прошлым ответом, а не пустым местом.
 */
const REFERENCES_CACHE_SECONDS = 3600;

export const referencesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getReferencesByType: build.query<Reference[], ReferenceBookType>({
      query: (type) =>
        request(endpointAccessMap.referencesRead, { pathParams: { type } }),
      transformResponse: (response: SuccessOf<GetReferenceByTypeResponseDto>) =>
        response.references.map(mapReferenceDtoToReference),
      keepUnusedDataFor: REFERENCES_CACHE_SECONDS,
    }),

    getRegions: build.query<Reference[], void>({
      query: () =>
        request(endpointAccessMap.referencesRead, {
          pathParams: { type: "regions" },
        }),
      transformResponse: (response: SuccessOf<GetRegionReferencesResponseDto>) =>
        response.regions.map(mapAddressReferenceDtoToReference),
      keepUnusedDataFor: REFERENCES_CACHE_SECONDS,
    }),

    getDistrictsByRegion: build.query<Reference[], GetDistrictReferencesQueryDto>({
      query: (params) =>
        request(endpointAccessMap.referencesRead, {
          pathParams: { type: "districts" },
          params,
        }),
      transformResponse: (
        response: SuccessOf<GetDistrictReferencesResponseDto>
      ) => response.districts.map(mapAddressReferenceDtoToReference),
      keepUnusedDataFor: REFERENCES_CACHE_SECONDS,
    }),
  }),
});

export const {
  useGetReferencesByTypeQuery,
  useGetRegionsQuery,
  useGetDistrictsByRegionQuery,
  useLazyGetDistrictsByRegionQuery,
} = referencesApi;
