const ROLE_ID_REGEX = /^[a-z0-9-]+$/;

export function normalizeRoleId(id: string): string {
  const normalized: string = id.toLowerCase();
  if (!ROLE_ID_REGEX.test(normalized)) {
    throw new Error(
      "Role ID must contain only lowercase letters, numbers, and hyphens"
    );
  }
  return normalized;
}

export { ROLE_ID_REGEX };
