export type AuthMethod = "local" | "oidc" | undefined;

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  authMethod?: AuthMethod;
}

export interface Role {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserFormValues {
  email: string;
  name: string;
  password: string;
  role: string;
}

export interface UserManagementDictionary {
  title: string;
  description: string;
  createUser: string;
  email: string;
  name: string;
  password: string;
  role: string;
  actions: string;
  changeRole: string;
  deleteUser: string;
  cancel: string;
  save: string;
  create: string;
  confirmDelete: string;
  confirmDeleteDescription: string;
  userDeleted: string;
  userCreated: string;
  roleUpdated: string;
  error: string;
  loading: string;
  noUsers: string;
  admin: string;
  user: string;
  emailRequired: string;
  passwordRequired: string;
  nameRequired: string;
  invalidEmail: string;
  cannotChangeOwnRole: string;
  cannotDeleteSelf: string;
  passwordMinLength: string;
  createUserDescription: string;
  authMethod: string;
  localUser: string;
  socialLogin: string;
  oidcUser: string;
  roleManagedByClaims: string;
  searchUsers: string;
  noUsersFound: string;
}

export interface UserManagementProps {
  dict: {
    userManagement: UserManagementDictionary;
  };
}
