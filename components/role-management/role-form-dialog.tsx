import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { RoleFormValues, RoleManagementDictionary } from "./types";
import { RoleColorPicker } from "./color-picker";
import {
  getBadgeStyle,
  getHexValue,
  getPresetHexColor,
  isHexColor,
} from "@/lib/admin/color-utils";
import { RoleMutationResult } from "@/hooks/use-roles";

interface RoleFormDialogProps {
  dict: RoleManagementDictionary;
  mode: "create" | "edit";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: RoleFormValues;
  isSubmitting: boolean;
  onSubmit: (values: RoleFormValues) => Promise<RoleMutationResult>;
}

const DEFAULT_VALUES: RoleFormValues = {
  id: "",
  displayName: "",
  badgeColor: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
};

export function RoleFormDialog({
  dict,
  mode,
  open,
  onOpenChange,
  initialValues,
  isSubmitting,
  onSubmit,
}: RoleFormDialogProps) {
  const contentKey = open
    ? `${mode}-${initialValues?.id ?? "create"}`
    : "closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <RoleFormDialogContent
          key={contentKey}
          dict={dict}
          mode={mode}
          initialValues={initialValues}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </Dialog>
  );
}

type RoleFormDialogContentProps = {
  dict: RoleManagementDictionary;
  mode: "create" | "edit";
  initialValues?: RoleFormValues;
  isSubmitting: boolean;
  onSubmit: (values: RoleFormValues) => Promise<RoleMutationResult>;
  onClose: () => void;
};

function RoleFormDialogContent({
  dict,
  mode,
  initialValues,
  isSubmitting,
  onSubmit,
  onClose,
}: RoleFormDialogContentProps) {
  const [formValues, setFormValues] = useState<RoleFormValues>(
    initialValues || DEFAULT_VALUES
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [customHexColor, setCustomHexColor] = useState<string>(() => {
    const values = initialValues || DEFAULT_VALUES;
    if (isHexColor(values.badgeColor)) {
      return getHexValue(values.badgeColor);
    }
    return getPresetHexColor(values.badgeColor) || "";
  });

  const handleChange = (partial: Partial<RoleFormValues>) => {
    setFormValues((prev) => ({ ...prev, ...partial }));
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (mode === "create") {
      if (!formValues.id.trim()) {
        errors.id = dict.idRequired;
      } else if (!/^[a-z0-9-]+$/.test(formValues.id.toLowerCase())) {
        errors.id = dict.idInvalid;
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setFormErrors({});
    if (!validate()) {
      return;
    }
    const payload: RoleFormValues = {
      id: formValues.id.toLowerCase(),
      displayName: formValues.displayName,
      badgeColor: formValues.badgeColor,
    };
    const result = await onSubmit(payload);
    if (result.success) {
      setCustomHexColor("");
      setFormErrors({});
      onClose();
    } else if (result.errorCode === "conflict") {
      setFormErrors({ id: dict.idExists });
    }
  };

  const isEditMode = mode === "edit";

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          {isEditMode ? dict.editRole : dict.createRole}
        </DialogTitle>
        <DialogDescription>
          {isEditMode
            ? "Update role display name and badge color. Role ID cannot be changed."
            : "Create a new role. The role ID will be used for mapping and must be unique."}
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{dict.id}</label>
          <Input
            value={formValues.id}
            onChange={(event) =>
              handleChange({
                id: isEditMode
                  ? event.target.value
                  : event.target.value.toLowerCase(),
              })
            }
            placeholder="e.g., supporter"
            disabled={isEditMode}
          />
          {formErrors.id && (
            <p className="text-sm text-destructive">{formErrors.id}</p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">
            {dict.displayName} (optional)
          </label>
          <Input
            value={formValues.displayName}
            onChange={(event) =>
              handleChange({ displayName: event.target.value })
            }
            placeholder="e.g., Supporter"
          />
        </div>
        <RoleColorPicker
          label={dict.badgeColor}
          badgeColor={formValues.badgeColor}
          onBadgeColorChange={(value) => handleChange({ badgeColor: value })}
          customHexColor={customHexColor}
          onCustomHexChange={setCustomHexColor}
        />
        {formValues.badgeColor && (
          <div className="mt-2">
            <p className="mb-1 text-xs text-muted-foreground">
              {dict.badgePreview}:
            </p>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                isHexColor(formValues.badgeColor) ? "" : formValues.badgeColor
              }`}
              style={getBadgeStyle(formValues.badgeColor)}
            >
              {formValues.displayName ||
                formValues.id ||
                dict.displayName ||
                "Role"}
            </span>
          </div>
        )}
      </div>
      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => {
            setFormErrors({});
            onClose();
          }}
        >
          {dict.cancel}
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              {dict.loading}
            </>
          ) : isEditMode ? (
            dict.update
          ) : (
            dict.create
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
