import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { Role, RoleManagementDictionary } from "./types";
import { getBadgeStyle, isHexColor } from "@/lib/admin/color-utils";

interface RoleDeleteDialogProps {
  dict: RoleManagementDictionary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
  isDeleting: boolean;
  onConfirm: () => Promise<void>;
}

const getDisplayName = (role?: Role | null): string => {
  if (!role) return "";
  return role.displayName || role.id.charAt(0).toUpperCase() + role.id.slice(1);
};

export function RoleDeleteDialog({
  dict,
  open,
  onOpenChange,
  role,
  isDeleting,
  onConfirm,
}: RoleDeleteDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onOpenChange(false);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dict.deleteRole}</DialogTitle>
          <DialogDescription>{dict.confirmDeleteDescription}</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm">{dict.confirmDelete}</p>
          {role && (
            <div className="mt-4 rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    isHexColor(role.badgeColor) ? "" : role.badgeColor
                  }`}
                  style={getBadgeStyle(role.badgeColor)}
                >
                  {getDisplayName(role)}
                </span>
                <span className="font-mono text-sm text-muted-foreground">
                  ({role.id})
                </span>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {dict.cancel}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                {dict.loading}
              </>
            ) : (
              dict.delete
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
