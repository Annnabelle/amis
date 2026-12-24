import type { CompanyResponseDto } from '@edem2000/amis.contracts/api/common/responses';
import type { UpdateCompanyDto } from '@edem2000/amis.contracts/api/companies/requests';
import type { Company, CompanyFormValues } from "entities/organization/types";

export const mapOrganizationDtoToEntity = (dto: CompanyResponseDto): Company => ({
  id: dto.id,
  tin: dto.tin,
  displayName: dto.displayName,
  name: {
    ru: dto.name.ru,
    en: dto.name.en,
    uz: dto.name.uz
  },
  legalName: dto.legalName,
  responsibleEmployees: {
    director: dto.responsibleEmployees.director,
    accountant: dto.responsibleEmployees.accountant
  },
  address: {
    regionId: dto.address.regionId,
    districtId: dto.address.districtId,
    region: dto.address.region,
    district: dto.address.district,
    address: dto.address.address
  },
  bankDetails: dto.bankDetails ? {
    bankName: dto.bankDetails.bankName,
    ccea: dto.bankDetails.ccea,
    account: dto.bankDetails.account,
    mfo: dto.bankDetails.mfo
  } : {},
  contacts: {
    phone: dto.contacts.phone,
    email: dto.contacts.email,
    url: dto.contacts.url,
    person: dto.contacts.person
  },
  vatCode: dto.vatCode,
  status: dto.status,
  deleted: dto.deleted,
  deletedAt: dto.deletedAt ? new Date(dto.deletedAt) : null,
  isTest: dto.isTest
});

/**
 * Форма компании в запрос правки. Директор уходит в responsibleEmployees;
 * адрес — только когда у него есть regionId и districtId, иначе контракт
 * отклоняет вложенный объект целиком и правка не сохраняется вовсе.
 */
export const mapCompanyFormToUpdateDto = (
    values: CompanyFormValues
): UpdateCompanyDto => {
  const director = values.director?.trim();
  const [last, first, middle] = director ? director.split(/\s+/) : [];
  const address = values.address;

  return {
    displayName: values.displayName,
    tin: values.tin,
    legalName: values.legalName,
    responsibleEmployees: director
        ? { director: { name: { first: first ?? '', last: last ?? '', middle: middle ?? '' } } }
        : undefined,
    address:
        address?.regionId && address.districtId
            ? {
              regionId: address.regionId,
              districtId: address.districtId,
              region: address.region,
              district: address.district,
              address: address.address ?? '',
            }
            : undefined,
    bankDetails: values.bankDetails,
    contacts: values.contacts,
    status: values.status,
  };
};

export const mapCreateOrganizationDtoToEntity = (dto: CompanyResponseDto): Company => ({
  id: dto.id,
  tin: dto.tin,
  displayName: dto.displayName,
  name: {
    ru: dto.name.ru,
    en: dto.name.en,
    uz: dto.name.uz
  },
  legalName: dto.legalName,
  responsibleEmployees: {
    director: dto.responsibleEmployees.director,
    accountant: dto.responsibleEmployees.accountant
  },
  address: {
    region: dto.address.region,
    district: dto.address.district,
    address: dto.address.address
  },
  bankDetails: dto.bankDetails ? {
    bankName: dto.bankDetails.bankName,
    ccea: dto.bankDetails.ccea,
    account: dto.bankDetails.account,
    mfo: dto.bankDetails.mfo
  } : {},
  contacts: {
    phone: dto.contacts.phone,
    email: dto.contacts.email,
    url: dto.contacts.url,
    person: dto.contacts.person
  },
  vatCode: dto.vatCode,
  status: dto.status,
  deleted: dto.deleted,
  deletedAt: dto.deletedAt ? new Date(dto.deletedAt) : null,
  isTest: dto.isTest
});






