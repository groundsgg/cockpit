import "server-only";
import {
  PERMISSIONS_CACHE_TTL,
  PERMISSIONS_CACHE_MAX_SIZE,
} from "@/constants/time";
import { Permission } from "@/lib/permissions";

/**
 * Cache entry with expiration timestamp
 */
type CacheEntry = {
  permissions: Permission[];
  expiresAt: number;
};

/**
 * In-memory cache for role-permission mappings
 * Uses a simple Map with TTL support and size limit
 */
class PermissionsCache {
  private cache: Map<string, CacheEntry> = new Map();
  private readonly ttl: number;
  private readonly maxSize: number;

  constructor(ttl: number, maxSize: number) {
    this.ttl = ttl;
    this.maxSize = maxSize;
  }

  /**
   * Get permissions for a role from cache
   * Returns null if not cached or expired
   */
  get(role: string): Permission[] | null {
    const entry = this.cache.get(role);
    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(role);
      return null;
    }

    return entry.permissions;
  }

  /**
   * Set permissions for a role in cache
   */
  set(role: string, permissions: Permission[]): void {
    // If cache is at max size, remove oldest entry (first in Map)
    if (this.cache.size >= this.maxSize && !this.cache.has(role)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    const expiresAt = Date.now() + this.ttl * 1000;
    this.cache.set(role, {
      permissions,
      expiresAt,
    });
  }

  /**
   * Remove a specific role from cache
   */
  delete(role: string): void {
    this.cache.delete(role);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clean expired entries from cache
   * Should be called periodically to prevent memory leaks
   */
  cleanExpired(): void {
    const now = Date.now();
    for (const [role, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(role);
      }
    }
  }

  /**
   * Get current cache size
   */
  size(): number {
    return this.cache.size;
  }
}

// Global cache instance (singleton)
const globalForPermissionsCache = globalThis as unknown as {
  permissionsCache: PermissionsCache | undefined;
};

function getPermissionsCache(): PermissionsCache {
  if (globalForPermissionsCache.permissionsCache) {
    return globalForPermissionsCache.permissionsCache;
  }

  const cache = new PermissionsCache(
    PERMISSIONS_CACHE_TTL,
    PERMISSIONS_CACHE_MAX_SIZE
  );

  // In non-production, store in global to prevent recreation
  if (process.env.NODE_ENV !== "production") {
    globalForPermissionsCache.permissionsCache = cache;
  }

  return cache;
}

const permissionsCache = getPermissionsCache();

/**
 * Get cached permissions for a role
 * Returns null if not in cache or expired
 */
export function getCachedPermissionsForRole(role: string): Permission[] | null {
  // Clean expired entries periodically (every 100th call to avoid overhead)
  if (Math.random() < 0.01) {
    permissionsCache.cleanExpired();
  }

  return permissionsCache.get(role);
}

/**
 * Cache permissions for a role
 */
export function cachePermissionsForRole(
  role: string,
  permissions: Permission[]
): void {
  permissionsCache.set(role, permissions);
}

/**
 * Invalidate cache for a specific role
 */
export function invalidateRolePermissionsCache(role: string): void {
  permissionsCache.delete(role);
}

/**
 * Invalidate all role permissions cache
 */
export function invalidateAllRolePermissionsCache(): void {
  permissionsCache.clear();
}

/**
 * Get cache statistics (for debugging/monitoring)
 */
export function getCacheStats(): {
  size: number;
  maxSize: number;
  ttl: number;
} {
  return {
    size: permissionsCache.size(),
    maxSize: PERMISSIONS_CACHE_MAX_SIZE,
    ttl: PERMISSIONS_CACHE_TTL,
  };
}
