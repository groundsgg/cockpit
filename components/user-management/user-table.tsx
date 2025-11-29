import { User, Role, UserManagementDictionary } from "./types";
import { SortButton } from "@/components/ui/sort-button";
import { RoleBadge } from "@/components/role-badge";
import { UserActionsMenu } from "./user-actions-menu";

interface UserTableProps {
  dict: UserManagementDictionary;
  users: User[];
  roles: Role[];
  sortField: keyof User | null;
  sortDirection: "asc" | "desc";
  onSort: (field: keyof User) => void;
  currentUserId?: string;
  isChangingRole: boolean;
  onRoleChange: (user: User, roleId: string) => void;
  onDelete: (user: User) => void;
}

export function UserTable({
  dict,
  users,
  roles,
  sortField,
  sortDirection,
  onSort,
  currentUserId,
  isChangingRole,
  onRoleChange,
  onDelete,
}: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.email}
                active={sortField === "email"}
                direction={sortDirection}
                onClick={() => onSort("email")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.name}
                active={sortField === "name"}
                direction={sortDirection}
                onClick={() => onSort("name")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.authMethod}
                active={sortField === "authMethod"}
                direction={sortDirection}
                onClick={() => onSort("authMethod")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.role}
                active={sortField === "role"}
                direction={sortDirection}
                onClick={() => onSort("role")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              {dict.actions}
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b transition-colors hover:bg-muted/50"
            >
              <td className="p-4 align-middle">{user.email}</td>
              <td className="p-4 align-middle">{user.name || "-"}</td>
              <td className="p-4 align-middle">
                {user.authMethod ? (
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      user.authMethod === "local"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        : "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200"
                    }`}
                  >
                    {user.authMethod === "local"
                      ? dict.localUser
                      : dict.oidcUser}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">-</span>
                )}
              </td>
              <td className="p-4 align-middle">
                <RoleBadge roleId={user.role} fallbackDisplayName={dict.user} />
              </td>
              <td className="p-4 align-middle">
                <UserActionsMenu
                  dict={dict}
                  user={user}
                  roles={roles}
                  currentUserId={currentUserId}
                  isChangingRole={isChangingRole}
                  onRoleChange={(roleId) => onRoleChange(user, roleId)}
                  onDelete={() => onDelete(user)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
