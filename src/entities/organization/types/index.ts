import type { Paginated } from 'shared/api';
import type {
  BankDetailsDto,
  CompanyStatus,
  ContactsDto,
  MultiLanguage
} from "shared/types/dtos";
import type { Employee } from '@edem2000/amis.contracts';

export type Company = {
  id: string;
  tin: string;
  displayName: string;
  name: MultiLanguage;
  legalName: string;
  responsibleEmployees: {
    director?: Employee;
    accountant?: Employee;
  };
  address: {
    regionId?: string;
    districtId?: string;
    region?: string;
    district?: string;
    address?: string;
  };
  bankDetails?: {
    bankName?: string;
    ccea?: string;
    account?: string;
    mfo?: string;
  };
  contacts: {
    phone?: string;
    email?: string;
    url?: string;
    person?: string;
  };
  vatCode: string | null;
  status: CompanyStatus;
  deleted: boolean;
  deletedAt: Date | null;
  isTest: boolean;
};

/**
 * Значения формы компании. Директор в форме — одна строка ФИО, в запросе это
 * responsibleEmployees.director; address сохраняется только с regionId и
 * districtId — без них контракт его не принимает.
 */
export type CompanyFormValues = {
  displayName?: string;
  tin?: string;
  legalName?: string;
  director?: string;
  address?: {
    regionId?: string;
    districtId?: string;
    region?: string;
    district?: string;
    address?: string;
  };
  bankDetails?: BankDetailsDto;
  contacts?: ContactsDto;
  status?: CompanyStatus;
};

export type CompanyList = Paginated<Company>;




