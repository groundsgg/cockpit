export function isHexColor(color: string): boolean {
  return color.startsWith("hex:");
}

export function getHexValue(color: string): string {
  if (isHexColor(color)) {
    return color.replace("hex:", "");
  }
  return "";
}

export function validateHexColor(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

export function getPresetHexColor(presetColor: string): string | null {
  const presetHexMap: Record<string, string> = {
    "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200": "#1e2939",
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200":
      "#59168b",
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200":
      "#733e0a",
    "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200": "#1c398e",
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":
      "#0d542b",
    "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200": "#82181a",
    "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200":
      "#7e2a0c",
    "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200": "#861043",
  };
  return presetHexMap[presetColor] || null;
}

export function getBadgeStyle(color: string): React.CSSProperties | undefined {
  if (isHexColor(color)) {
    const hex = getHexValue(color);
    if (!hex) {
      return undefined;
    }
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
}
