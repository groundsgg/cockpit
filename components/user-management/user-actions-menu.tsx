import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Trash2 } from "lucide-react";
import { Role, User, UserManagementDictionary } from "./types";

interface UserActionsMenuProps {
  dict: UserManagementDictionary;
  user: User;
  roles: Role[];
  currentUserId?: string;
  isChangingRole: boolean;
  onRoleChange: (roleId: string) => void;
  onDelete: () => void;
}

export function UserActionsMenu({
  dict,
  user,
  roles,
  currentUserId,
  isChangingRole,
  onRoleChange,
  onDelete,
}: UserActionsMenuProps) {
  const isCurrentUser = user.id === currentUserId;
  const roleChangeDisabled =
    isCurrentUser || isChangingRole || user.authMethod === "oidc";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={dict.actions}>
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            disabled={roleChangeDisabled}
            title={
              user.authMethod === "oidc" ? dict.roleManagedByClaims : undefined
            }
          >
            {dict.changeRole}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {roles.map((role) => (
              <DropdownMenuCheckboxItem
                key={role.id}
                checked={user.role === role.id}
                onSelect={(event) => {
                  event.preventDefault();
                  if (user.role !== role.id) {
                    onRoleChange(role.id);
                  }
                }}
                disabled={roleChangeDisabled}
              >
                {role.displayName || role.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            onDelete();
          }}
          disabled={isCurrentUser}
          variant="destructive"
        >
          <Trash2 className="mr-2 size-4" />
          {dict.deleteUser}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
