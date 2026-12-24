import {
  CompanyMembershipState,
  CompanyRole,
} from '@edem2000/amis.contracts'
import type { Paginated } from 'shared/api'

export {
  CompanyMembershipState,
  CompanyRole,
}

import type {
  GetCompanyMembershipsDto,
  SearchCompanyMembershipsDto,
} from '@edem2000/amis.contracts/api/company-memberships/requests';
import type { UserStatus } from "shared/types/dtos";


export type CompanyMembership = {
  id: string;
  userId: string;
  companyId: string;
  user?: CompanyMembershipUserPreview;
  roles: CompanyRole[];
  state: CompanyMembershipState;
  createdBy: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
};

/** Компания уходит заголовком x-company-id, остальное — контрактный query. */
export type CompanyMembershipListQuery = GetCompanyMembershipsDto & {
  companyId: string;
};

export type SearchCompanyMembershipsQuery = SearchCompanyMembershipsDto & {
  companyId: string;
};

export type CompanyMembershipList = Paginated<CompanyMembership>;

export type CompanyMembershipUserPreview = {
  id: string;
  firstName: string;
  lastName: string;
  status: UserStatus | string;
  email: string;
  phone: string;
};
