"use client";

import { useEffect, useState } from "react";
import { getBadgeStyle, isHexColor } from "@/lib/admin/color-utils";

type RoleBadgeProps = {
  roleId: string | null | undefined;
  fallbackDisplayName?: string;
  className?: string;
};

export function RoleBadge({
  roleId,
  fallbackDisplayName,
  className = "",
}: RoleBadgeProps) {
  const [badgeProps, setBadgeProps] = useState<{
    colorClasses: string;
    displayName: string;
  } | null>(null);

  useEffect(() => {
    if (!roleId) {
      return;
    }
    let cancelled = false;
    fetch(`/api/roles/badge?roleId=${encodeURIComponent(roleId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setBadgeProps(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          // Fallback to defaults
          setBadgeProps({
            colorClasses:
              "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
            displayName: roleId.charAt(0).toUpperCase() + roleId.slice(1),
          });
        }
      });
    return () => {
      cancelled = true;
      setBadgeProps(null);
    };
  }, [roleId]);

  if (!roleId && !fallbackDisplayName) {
    return null;
  }

  const colorClasses =
    badgeProps?.colorClasses ||
    (roleId === "admin"
      ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      : roleId === "guest"
        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200");

  const displayName =
    badgeProps?.displayName ||
    (roleId === "admin"
      ? "Admin"
      : roleId === "guest"
        ? "Guest"
        : fallbackDisplayName ||
          (roleId ? roleId.charAt(0).toUpperCase() + roleId.slice(1) : null) ||
          "User");

  const badgeStyle = badgeProps?.colorClasses
    ? getBadgeStyle(badgeProps.colorClasses)
    : undefined;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        badgeProps?.colorClasses && isHexColor(badgeProps.colorClasses)
          ? ""
          : colorClasses
      } ${className}`}
      style={badgeStyle}
    >
      {displayName}
    </span>
  );
}
