import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  getBadgeStyle,
  getHexValue,
  getPresetHexColor,
  isHexColor,
  validateHexColor,
} from "@/lib/admin/color-utils";

export const BADGE_COLOR_OPTIONS = [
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
] as const;

interface RoleColorPickerProps {
  label: string;
  badgeColor: string;
  onBadgeColorChange: (value: string) => void;
  customHexColor: string;
  onCustomHexChange: (value: string) => void;
}

export function RoleColorPicker({
  label,
  badgeColor,
  onBadgeColorChange,
  customHexColor,
  onCustomHexChange,
}: RoleColorPickerProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="grid grid-cols-4 gap-2">
        {BADGE_COLOR_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              onBadgeColorChange(option.value);
              const presetHex = getPresetHexColor(option.value);
              onCustomHexChange(presetHex || "");
            }}
            className={cn(
              "h-10 rounded-md border transition-all",
              badgeColor === option.value
                ? "border-primary ring-1 ring-primary"
                : "border-border"
            )}
          >
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                option.preview
              )}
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
            onChange={(event) => {
              const value = event.target.value;
              onCustomHexChange(value);
              if (validateHexColor(value)) {
                onBadgeColorChange(`hex:${value}`);
              }
            }}
            className="flex-1 font-mono"
          />
          <Input
            type="color"
            value={
              getHexValue(badgeColor) ||
              getPresetHexColor(badgeColor) ||
              "#000000"
            }
            onChange={(event) => {
              const hex = event.target.value.toUpperCase();
              onCustomHexChange(hex);
              onBadgeColorChange(`hex:${hex}`);
            }}
            className="h-9 w-16 cursor-pointer"
          />
        </div>
        {customHexColor && !validateHexColor(customHexColor) && (
          <p className="text-xs text-destructive">
            Invalid hex color format. Use #RRGGBB.
          </p>
        )}
      </div>
    </div>
  );
}
