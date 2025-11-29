import { ConfirmDialog } from "@/components/confirm-dialog";
import { User, UserManagementDictionary } from "./types";

interface DeleteUserDialogProps {
  dict: UserManagementDictionary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  isDeleting: boolean;
  onConfirm: () => Promise<void>;
}

export function DeleteUserDialog({
  dict,
  open,
  onOpenChange,
  user,
  isDeleting,
  onConfirm,
}: DeleteUserDialogProps) {
  const description = user
    ? `${dict.confirmDelete}\n${dict.confirmDeleteDescription}\n${dict.email}: ${user.email}\n${dict.name}: ${user.name || "-"}`
    : `${dict.confirmDelete}\n${dict.confirmDeleteDescription}`;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
      }}
      title={dict.deleteUser}
      description={description}
      confirmText={dict.deleteUser}
      cancelText={dict.cancel}
      confirmVariant="destructive"
      onConfirm={onConfirm}
      isLoading={isDeleting}
    />
  );
}
