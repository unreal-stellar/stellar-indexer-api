export type Permission =
  | "transactions:read"
  | "transactions:write"
  | "accounts:read"
  | "accounts:write"
  | "assets:read"
  | "assets:write"
  | "ledgers:read"
  | "analytics:read"
  | "admin:read"
  | "admin:write"
  | "*";

export const PERMISSION_SETS = {
  READ_ONLY: [
    "transactions:read",
    "accounts:read",
    "assets:read",
    "ledgers:read",
    "analytics:read",
  ] as Permission[],
  READ_WRITE: [
    "transactions:read",
    "transactions:write",
    "accounts:read",
    "accounts:write",
    "assets:read",
    "assets:write",
    "ledgers:read",
    "analytics:read",
  ] as Permission[],
  ADMIN: ["*"] as Permission[],
} as const;

/**
 * Check if a set of permissions satisfies a required permission.
 */
export function hasPermission(
  userPermissions: string[],
  required: Permission,
): boolean {
  if (userPermissions.includes("*")) return true;
  return userPermissions.includes(required);
}

/**
 * Check if all required permissions are present.
 */
export function hasAllPermissions(
  userPermissions: string[],
  required: Permission[],
): boolean {
  return required.every((p) => hasPermission(userPermissions, p));
}

/**
 * Check if any of the required permissions are present.
 */
export function hasAnyPermission(
  userPermissions: string[],
  required: Permission[],
): boolean {
  return required.some((p) => hasPermission(userPermissions, p));
}

/**
 * Factory: create a permission guard that throws if permission is missing.
 */
export function requirePermission(required: Permission) {
  return (userPermissions: string[]): void => {
    if (!hasPermission(userPermissions, required)) {
      throw new Error(`Insufficient permissions. Required: ${required}`);
    }
  };
}
