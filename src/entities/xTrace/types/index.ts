import type {
  CompanyFakturaUzIntegrationStatus,
  CompanyXTraceIntegrationStatus,
} from '@edem2000/amis.contracts';

export type {
  CompanyFakturaUzIntegrationStatus,
  CompanyXTraceIntegrationStatus,
};

import type {
  SaveCompanyFakturaUzIntegrationDto,
  SaveCompanyXTraceIntegrationDto,
  ValidateCompanyXTraceTokenDto,
} from '@edem2000/amis.contracts/api/companies/requests';
import type { HexString, MultiLanguage } from "shared/types/dtos";

export type XTraceTokenValidation = {
    expireDate: string;
    isTest: boolean;
    name: MultiLanguage;
    fullName: MultiLanguage;
    productGroups: string[];
};

export type ValidateCompanyXTraceIntegrationToken = ValidateCompanyXTraceTokenDto & {
    companyId: HexString;
};

export type XTraceIntegrationTokenValidation = XTraceTokenValidation;

export type CreateCompanyXTraceIntegration = SaveCompanyXTraceIntegrationDto & {
    companyId: HexString;
};

export type UpdateCompanyXTraceIntegration = CreateCompanyXTraceIntegration;

export type CompanyXTraceIntegration = {
    id: string;
    companyId: HexString;
    status: CompanyXTraceIntegrationStatus;
    tokenInfo: {
        tokenId?: string;
        token: string;
        expireDate: string;
        updateDate?: string;
    };
    productGroups: string[];
    businessPlaceId: number;
    isTest: boolean;
    productsSynchronizedAt: string | null;
    lastSynchronizedAt: string | null;
    createdAt: string;
};

export type CreateCompanyFakturaUzIntegration = SaveCompanyFakturaUzIntegrationDto & {
    companyId: HexString;
};

export type CompanyFakturaUzIntegration = {
    id: string;
    companyId: HexString;
    status: CompanyFakturaUzIntegrationStatus;
    credentials: {
        username: string;
        password: string;
        clientId: string;
        clientSecret: string;
    };
    isTest: boolean;
    createdAt: string;
};
