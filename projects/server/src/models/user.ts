import type { AccountType } from '@daghit/typings';

export const userRoles = {
    administrator: 'ADMINISTRATOR',
    superAdmin: 'SUPER ADMIN',
    owner: 'OWNER',
    normalUser: 'NORMAL USER',
} as const;

export type UserRole = typeof userRoles[keyof typeof userRoles];

export type User = {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  types: AccountType[];
};

export const accountTypesByRole: Record<UserRole, AccountType[]> = {
    [userRoles.administrator]: ['admin'],
    [userRoles.superAdmin]: ['admin'],
    [userRoles.owner]: ['member', 'owner'],
    [userRoles.normalUser]: ['member'],
};

export const splitFullName = (name: string) => {
    const [firstName = '', ...lastNameParts] = name.trim().split(/\s+/);
    return {
        firstName,
        lastName: lastNameParts.join(' '),
    };
};
