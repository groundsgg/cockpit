"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { CreateUserFormValues, Role, UserManagementDictionary } from "./types";
import { UserMutationResult } from "@/hooks/use-users";

interface CreateUserDialogProps {
  dict: UserManagementDictionary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: Role[];
  isSubmitting: boolean;
  onSubmit: (values: CreateUserFormValues) => Promise<UserMutationResult>;
}

const INITIAL_VALUES: CreateUserFormValues = {
  email: "",
  name: "",
  password: "",
  role: "user",
};

export function CreateUserDialog({
  dict,
  open,
  onOpenChange,
  roles,
  isSubmitting,
  onSubmit,
}: CreateUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <CreateUserDialogContent
          dict={dict}
          roles={roles}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </Dialog>
  );
}

type CreateUserDialogContentProps = {
  dict: UserManagementDictionary;
  roles: Role[];
  isSubmitting: boolean;
  onSubmit: (values: CreateUserFormValues) => Promise<UserMutationResult>;
  onClose: () => void;
};

function CreateUserDialogContent({
  dict,
  roles,
  isSubmitting,
  onSubmit,
  onClose,
}: CreateUserDialogContentProps) {
  const [formValues, setFormValues] =
    useState<CreateUserFormValues>(INITIAL_VALUES);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof CreateUserFormValues, string>>
  >({});

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof CreateUserFormValues, string>> = {};
    if (!formValues.email) {
      errors.email = dict.emailRequired;
    } else if (!validateEmail(formValues.email)) {
      errors.email = dict.invalidEmail;
    }
    if (!formValues.name) {
      errors.name = dict.nameRequired;
    }
    if (!formValues.password) {
      errors.password = dict.passwordRequired;
    } else if (formValues.password.length < 8) {
      errors.password = dict.passwordMinLength;
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }
    const result = await onSubmit(formValues);
    if (result.success) {
      setFormValues(INITIAL_VALUES);
      setFormErrors({});
      onClose();
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{dict.createUser}</DialogTitle>
        <DialogDescription>{dict.createUserDescription}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{dict.email}</label>
          <Input
            type="email"
            value={formValues.email}
            onChange={(event) =>
              setFormValues({ ...formValues, email: event.target.value })
            }
            aria-invalid={!!formErrors.email}
          />
          {formErrors.email && (
            <p className="text-sm text-destructive">{formErrors.email}</p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{dict.name}</label>
          <Input
            type="text"
            value={formValues.name}
            onChange={(event) =>
              setFormValues({ ...formValues, name: event.target.value })
            }
            aria-invalid={!!formErrors.name}
          />
          {formErrors.name && (
            <p className="text-sm text-destructive">{formErrors.name}</p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{dict.password}</label>
          <Input
            type="password"
            value={formValues.password}
            onChange={(event) =>
              setFormValues({ ...formValues, password: event.target.value })
            }
            aria-invalid={!!formErrors.password}
          />
          {formErrors.password && (
            <p className="text-sm text-destructive">{formErrors.password}</p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{dict.role}</label>
          <Select
            value={formValues.role}
            onValueChange={(value) =>
              setFormValues({ ...formValues, role: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.displayName || role.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
          ) : (
            dict.create
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
