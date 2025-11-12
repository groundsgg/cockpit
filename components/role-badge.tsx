"use client";

import { useEffect, useState } from "react";

type RoleBadgeProps = {
  roleId: string | null | undefined;
  fallbackDisplayName?: string;
  className?: string;
};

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
