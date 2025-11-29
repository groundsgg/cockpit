export interface Role {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleFormValues {
  id: string;
  displayName: string;
  badgeColor: string;
}

export interface RoleManagementDictionary {
  title: string;
  description: string;
  id: string;
  displayName: string;
  badgeColor: string;
  createRole: string;
  editRole: string;
  deleteRole: string;
  save: string;
  cancel: string;
  create: string;
  update: string;
  delete: string;
  loading: string;
  error: string;
  success: string;
  roleCreated: string;
  roleUpdated: string;
  roleDeleted: string;
  noRoles: string;
  idRequired: string;
  idInvalid: string;
  idExists: string;
  confirmDelete: string;
  confirmDeleteDescription: string;
  cannotDeleteInUse: string;
  preview: string;
  badgePreview: string;
  searchRoles: string;
  noRolesFound: string;
}

export interface RoleManagementProps {
  dict: {
    roleManagement: RoleManagementDictionary;
  };
}
