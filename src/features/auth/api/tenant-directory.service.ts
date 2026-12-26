import {
  TenantLookupEndpoints,
  type PublicClientKey,
  type PublicTenant,
} from "@novacore-ecosystem/frontend-foundation";
import type {
  TenantDirectoryService,
  TenantOption,
} from "@novacore-ecosystem/frontend-next-shadcn";

interface Envelope<T> {
  success: boolean;
  data?: T;
}

const TENANCY_PREFIX = "/api/tenancy";
const MIN_SEARCH_LENGTH = 2;

async function read<T>(path: string): Promise<T> {
  const response = await fetch(`${TENANCY_PREFIX}${path}`, { cache: "no-store" });
  const envelope = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !envelope?.success || envelope.data === undefined)
    throw new Error("Tenant lookup failed");

  return envelope.data;
}

/** Looks tenants up through the public endpoints of the tenant service, before any sign-in */
export function createTenantDirectoryService(appCode: string): TenantDirectoryService {
  return {
    async searchTenants(query: string): Promise<TenantOption[]> {
      const term = query.trim();
      if (term.length < MIN_SEARCH_LENGTH) return [];

      const tenants = await read<PublicTenant[]>(
        `${TenantLookupEndpoints.searchTenants.path}?search=${encodeURIComponent(term)}`);

      return tenants.map(tenant => ({
        id: tenant.code,
        name: tenant.name,
        clientKey: "",
      }));
    },

    async resolveClientKey(tenant: TenantOption): Promise<string> {
      const path = TenantLookupEndpoints.getClientKey.path
        .replace(":tenantCode", encodeURIComponent(tenant.id))
        .replace(":appCode", encodeURIComponent(appCode));
      const result = await read<PublicClientKey>(path);

      return result.clientKey;
    },
  };
}
