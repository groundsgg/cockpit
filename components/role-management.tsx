"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Loader2,
  X,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Role = {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
};

type RoleManagementProps = {
  dict: {
    roleManagement: {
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
    };
  };
};

const BADGE_COLOR_OPTIONS = [
  {
    value: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
    label: "Gray",
    preview: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  },
  {
    value:
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    label: "Purple",
    preview:
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  },
  {
    value:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    label: "Yellow",
    preview:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  },
  {
    value: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    label: "Blue",
    preview: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  },
  {
    value: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    label: "Green",
    preview:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  },
  {
    value: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    label: "Red",
    preview: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  },
  {
    value:
      "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    label: "Orange",
    preview:
      "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  },
  {
    value: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
    label: "Pink",
    preview: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  },
];

export function RoleManagement({ dict }: RoleManagementProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    displayName: "",
    badgeColor: BADGE_COLOR_OPTIONS[0].value,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [customHexColor, setCustomHexColor] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof Role | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Helper function to check if badgeColor is a hex color
  const isHexColor = (color: string): boolean => {
    return color.startsWith("hex:");
  };

  // Helper function to extract hex value
  const getHexValue = (color: string): string => {
    if (isHexColor(color)) {
      return color.replace("hex:", "");
    }
    return "";
  };

  // Helper function to get badge style from color
  const getBadgeStyle = (color: string): React.CSSProperties | undefined => {
    if (isHexColor(color)) {
      const hex = getHexValue(color);
      // Calculate text color based on background brightness
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      const textColor = brightness > 128 ? "#1f2937" : "#f9fafb";
      return {
        backgroundColor: hex,
        color: textColor,
      };
    }
    return undefined;
  };

  // Helper function to validate hex color
  const validateHexColor = (hex: string): boolean => {
    return /^#[0-9A-Fa-f]{6}$/.test(hex);
  };

  // Helper function to get hex color from preset color
  // Returns the background color hex value that matches the actual rendered chip color
  const getPresetHexColor = (presetColor: string): string | null => {
    const presetHexMap: Record<string, string> = {
      "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200":
        "#1e2939",
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200":
        "#59168b",
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200":
        "#733e0a",
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200":
        "#1c398e",
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":
        "#0d542b",
      "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200": "#82181a",
      "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200":
        "#7e2a0c",
      "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200":
        "#861043",
    };
    return presetHexMap[presetColor] || null;
  };

  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/roles");
      if (!response.ok) {
        throw new Error("Failed to load roles");
      }
      const data = await response.json();
      setRoles(data.roles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.roleManagement.error);
    } finally {
      setIsLoading(false);
    }
  }, [dict.roleManagement.error]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.id.trim()) {
      errors.id = dict.roleManagement.idRequired;
    } else if (!/^[a-z0-9-]+$/.test(formData.id.toLowerCase())) {
      errors.id = dict.roleManagement.idInvalid;
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateRole = async () => {
    setFormErrors({});
    if (!validateForm()) {
      return;
    }
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: formData.id.toLowerCase(),
          displayName: formData.displayName.trim() || null,
          badgeColor: formData.badgeColor,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          setFormErrors({ id: dict.roleManagement.idExists });
        } else {
          setError(errorData.error || dict.roleManagement.error);
        }
        return;
      }
      setSuccessMessage(dict.roleManagement.roleCreated);
      setIsCreateDialogOpen(false);
      setFormData({
        id: "",
        displayName: "",
        badgeColor: BADGE_COLOR_OPTIONS[0].value,
      });
      setCustomHexColor("");
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.roleManagement.error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setFormData({
      id: role.id,
      displayName: role.displayName || "",
      badgeColor: role.badgeColor,
    });
    if (isHexColor(role.badgeColor)) {
      setCustomHexColor(getHexValue(role.badgeColor));
    } else {
      const presetHex = getPresetHexColor(role.badgeColor);
      setCustomHexColor(presetHex || "");
    }
    setIsEditDialogOpen(true);
  };

  const handleUpdateRole = async () => {
    if (!editingRole) return;
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/roles", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingRole.id,
          displayName: formData.displayName.trim() || null,
          badgeColor: formData.badgeColor,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || dict.roleManagement.error);
        return;
      }
      setSuccessMessage(dict.roleManagement.roleUpdated);
      setIsEditDialogOpen(false);
      setEditingRole(null);
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.roleManagement.error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!roleToDelete) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/roles?id=${roleToDelete.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          setError(dict.roleManagement.cannotDeleteInUse);
        } else {
          setError(errorData.error || dict.roleManagement.error);
        }
        return;
      }
      setSuccessMessage(dict.roleManagement.roleDeleted);
      setIsDeleteDialogOpen(false);
      setRoleToDelete(null);
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.roleManagement.error);
    } finally {
      setIsSaving(false);
    }
  };

  const getDisplayName = (role: Role): string => {
    return (
      role.displayName || role.id.charAt(0).toUpperCase() + role.id.slice(1)
    );
  };

  const handleSort = (field: keyof Role) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new field with ascending direction
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedRoles = useMemo(() => {
    let filtered = roles;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((role) => {
        const id = role.id?.toLowerCase() || "";
        const displayName = getDisplayName(role).toLowerCase() || "";
        const badgeColorLabel =
          BADGE_COLOR_OPTIONS.find(
            (opt) => opt.value === role.badgeColor
          )?.label.toLowerCase() || "custom";

        return (
          id.includes(query) ||
          displayName.includes(query) ||
          badgeColorLabel.includes(query)
        );
      });
    }

    // Apply sorting
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        let aValue: string | number | null | undefined = a[sortField] as
          | string
          | number
          | null
          | undefined;
        let bValue: string | number | null | undefined = b[sortField] as
          | string
          | number
          | null
          | undefined;

        // Handle null/undefined values
        if (aValue === null || aValue === undefined) aValue = "";
        if (bValue === undefined || bValue === null) bValue = "";

        // Special handling for displayName (use getDisplayName)
        if (sortField === "displayName") {
          aValue = getDisplayName(a);
          bValue = getDisplayName(b);
        }

        // Special handling for badgeColor (use label)
        if (sortField === "badgeColor") {
          const aLabel =
            BADGE_COLOR_OPTIONS.find((opt) => opt.value === a.badgeColor)
              ?.label || "Custom";
          const bLabel =
            BADGE_COLOR_OPTIONS.find((opt) => opt.value === b.badgeColor)
              ?.label || "Custom";
          aValue = aLabel;
          bValue = bLabel;
        }

        // Convert to string for comparison
        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();

        let comparison = 0;
        if (aStr < bStr) comparison = -1;
        else if (aStr > bStr) comparison = 1;

        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [roles, searchQuery, sortField, sortDirection]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">
          {dict.roleManagement.loading}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {dict.roleManagement.title}
          </h2>
          <p className="text-muted-foreground mt-1">
            {dict.roleManagement.description}
          </p>
        </div>
        <Button
          onClick={() => {
            setIsCreateDialogOpen(true);
            setCustomHexColor("");
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          {dict.roleManagement.createRole}
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
          {successMessage}
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={dict.roleManagement.searchRoles}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {dict.roleManagement.loading}
            </span>
          </div>
        ) : filteredAndSortedRoles.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {searchQuery
              ? dict.roleManagement.noRolesFound
              : dict.roleManagement.noRoles}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("id")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.roleManagement.id}
                      {sortField === "id" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("displayName")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.roleManagement.displayName}
                      {sortField === "displayName" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("badgeColor")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.roleManagement.badgeColor}
                      {sortField === "badgeColor" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.roleManagement.preview}
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedRoles.map((role) => (
                  <tr
                    key={role.id}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="p-4 align-middle font-mono text-sm">
                      {role.id}
                    </td>
                    <td className="p-4 align-middle">{getDisplayName(role)}</td>
                    <td className="p-4 align-middle">
                      <span className="text-xs text-muted-foreground">
                        {BADGE_COLOR_OPTIONS.find(
                          (opt) => opt.value === role.badgeColor
                        )?.label || "Custom"}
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
                            onSelect={(e) => {
                              e.preventDefault();
                              handleEditRole(role);
                            }}
                          >
                            <Edit2 className="mr-2 size-4" />
                            {dict.roleManagement.editRole}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              setRoleToDelete(role);
                              setIsDeleteDialogOpen(true);
                            }}
                            variant="destructive"
                          >
                            <Trash2 className="mr-2 size-4" />
                            {dict.roleManagement.deleteRole}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.roleManagement.createRole}</DialogTitle>
            <DialogDescription>
              Create a new role. The role ID will be used for mapping and must
              be unique.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.id}
              </label>
              <Input
                value={formData.id}
                onChange={(e) =>
                  setFormData({ ...formData, id: e.target.value.toLowerCase() })
                }
                placeholder="e.g., supporter"
              />
              {formErrors.id && (
                <p className="text-sm text-destructive">{formErrors.id}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.displayName} (optional)
              </label>
              <Input
                value={formData.displayName}
                onChange={(e) =>
                  setFormData({ ...formData, displayName: e.target.value })
                }
                placeholder="e.g., Supporter"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.badgeColor}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {BADGE_COLOR_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, badgeColor: option.value });
                      const presetHex = getPresetHexColor(option.value);
                      setCustomHexColor(presetHex || "");
                    }}
                    className={`h-10 rounded-md border transition-all ${
                      formData.badgeColor === option.value
                        ? "border-primary ring-1 ring-primary"
                        : "border-border"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${option.preview}`}
                    >
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Custom Color (Hex)
                </label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="#FF5733"
                    value={customHexColor}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCustomHexColor(value);
                      if (validateHexColor(value)) {
                        setFormData({
                          ...formData,
                          badgeColor: `hex:${value}`,
                        });
                      }
                    }}
                    className="flex-1 font-mono"
                  />
                  <Input
                    type="color"
                    value={
                      getHexValue(formData.badgeColor) ||
                      getPresetHexColor(formData.badgeColor) ||
                      "#000000"
                    }
                    onChange={(e) => {
                      const hex = e.target.value.toUpperCase();
                      setCustomHexColor(hex);
                      setFormData({ ...formData, badgeColor: `hex:${hex}` });
                    }}
                    className="w-16 h-9 cursor-pointer"
                  />
                </div>
                {customHexColor && !validateHexColor(customHexColor) && (
                  <p className="text-xs text-destructive">
                    Invalid hex color format. Use #RRGGBB format.
                  </p>
                )}
              </div>
              {formData.badgeColor && (
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground mb-1">
                    {dict.roleManagement.badgePreview}:
                  </p>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      isHexColor(formData.badgeColor) ? "" : formData.badgeColor
                    }`}
                    style={getBadgeStyle(formData.badgeColor)}
                  >
                    {formData.displayName || formData.id || "Role"}
                  </span>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setFormData({
                  id: "",
                  displayName: "",
                  badgeColor: BADGE_COLOR_OPTIONS[0].value,
                });
                setCustomHexColor("");
                setFormErrors({});
              }}
            >
              {dict.roleManagement.cancel}
            </Button>
            <Button onClick={handleCreateRole} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {dict.roleManagement.loading}
                </>
              ) : (
                dict.roleManagement.create
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.roleManagement.editRole}</DialogTitle>
            <DialogDescription>
              Update role display name and badge color. Role ID cannot be
              changed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.id}
              </label>
              <Input
                value={editingRole?.id || ""}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.displayName} (optional)
              </label>
              <Input
                value={formData.displayName}
                onChange={(e) =>
                  setFormData({ ...formData, displayName: e.target.value })
                }
                placeholder="e.g., Supporter"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.roleManagement.badgeColor}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {BADGE_COLOR_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, badgeColor: option.value });
                      const presetHex = getPresetHexColor(option.value);
                      setCustomHexColor(presetHex || "");
                    }}
                    className={`h-10 rounded-md border transition-all ${
                      formData.badgeColor === option.value
                        ? "border-primary ring-1 ring-primary"
                        : "border-border"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${option.preview}`}
                    >
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Custom Color (Hex)
                </label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="#FF5733"
                    value={customHexColor}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCustomHexColor(value);
                      if (validateHexColor(value)) {
                        setFormData({
                          ...formData,
                          badgeColor: `hex:${value}`,
                        });
                      }
                    }}
                    className="flex-1 font-mono"
                  />
                  <Input
                    type="color"
                    value={
                      getHexValue(formData.badgeColor) ||
                      getPresetHexColor(formData.badgeColor) ||
                      "#000000"
                    }
                    onChange={(e) => {
                      const hex = e.target.value.toUpperCase();
                      setCustomHexColor(hex);
                      setFormData({ ...formData, badgeColor: `hex:${hex}` });
                    }}
                    className="w-16 h-9 cursor-pointer"
                  />
                </div>
                {customHexColor && !validateHexColor(customHexColor) && (
                  <p className="text-xs text-destructive">
                    Invalid hex color format. Use #RRGGBB format.
                  </p>
                )}
              </div>
              {formData.badgeColor && editingRole && (
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground mb-1">
                    {dict.roleManagement.badgePreview}:
                  </p>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      isHexColor(formData.badgeColor) ? "" : formData.badgeColor
                    }`}
                    style={getBadgeStyle(formData.badgeColor)}
                  >
                    {formData.displayName || editingRole.id}
                  </span>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingRole(null);
                setCustomHexColor("");
              }}
            >
              {dict.roleManagement.cancel}
            </Button>
            <Button onClick={handleUpdateRole} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {dict.roleManagement.loading}
                </>
              ) : (
                dict.roleManagement.update
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.roleManagement.deleteRole}</DialogTitle>
            <DialogDescription>
              {dict.roleManagement.confirmDeleteDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm">{dict.roleManagement.confirmDelete}</p>
            {roleToDelete && (
              <div className="mt-4 rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      isHexColor(roleToDelete.badgeColor)
                        ? ""
                        : roleToDelete.badgeColor
                    }`}
                    style={getBadgeStyle(roleToDelete.badgeColor)}
                  >
                    {getDisplayName(roleToDelete)}
                  </span>
                  <span className="font-mono text-sm text-muted-foreground">
                    ({roleToDelete.id})
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setRoleToDelete(null);
              }}
            >
              {dict.roleManagement.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteRole}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {dict.roleManagement.loading}
                </>
              ) : (
                dict.roleManagement.delete
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
