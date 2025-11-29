import { Edit2, MoreVertical, Trash2 } from "lucide-react";
import { Role } from "./types";
import { RoleManagementDictionary } from "./types";
import { BADGE_COLOR_OPTIONS } from "./color-picker";
import { getBadgeStyle, isHexColor } from "@/lib/admin/color-utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortButton } from "@/components/ui/sort-button";

interface RoleTableProps {
  dict: RoleManagementDictionary;
  roles: Role[];
  sortField: keyof Role | null;
  sortDirection: "asc" | "desc";
  onSort: (field: keyof Role) => void;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
}

const getDisplayName = (role: Role): string => {
  return role.displayName || role.id.charAt(0).toUpperCase() + role.id.slice(1);
};

const getBadgeLabel = (badgeColor: string): string => {
  return (
    BADGE_COLOR_OPTIONS.find((option) => option.value === badgeColor)?.label ||
    "Custom"
  );
};

export function RoleTable({
  dict,
  roles,
  sortField,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
}: RoleTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.id}
                active={sortField === "id"}
                direction={sortDirection}
                onClick={() => onSort("id")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.displayName}
                active={sortField === "displayName"}
                direction={sortDirection}
                onClick={() => onSort("displayName")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              <SortButton
                label={dict.badgeColor}
                active={sortField === "badgeColor"}
                direction={sortDirection}
                onClick={() => onSort("badgeColor")}
              />
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              {dict.preview}
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr
              key={role.id}
              className="border-b transition-colors hover:bg-muted/50"
            >
              <td className="p-4 align-middle font-mono text-sm">{role.id}</td>
              <td className="p-4 align-middle">{getDisplayName(role)}</td>
              <td className="p-4 align-middle">
                <span className="text-xs text-muted-foreground">
                  {getBadgeLabel(role.badgeColor)}
                </span>
              </td>
              <td className="p-4 align-middle">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    isHexColor(role.badgeColor) ? "" : role.badgeColor
                  }`}
                  style={getBadgeStyle(role.badgeColor)}
                >
                  {getDisplayName(role)}
                </span>
              </td>
              <td className="p-4 align-middle">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        onEdit(role);
                      }}
                    >
                      <Edit2 className="mr-2 size-4" />
                      {dict.editRole}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        onDelete(role);
                      }}
                      variant="destructive"
                    >
                      <Trash2 className="mr-2 size-4" />
                      {dict.deleteRole}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
