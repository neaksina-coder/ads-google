import { adsGet, adsPost, AdsRequestOptions } from './client';
import { assertTestModeAllowed } from './testModeGuard';

export interface CustomerInfo {
  id: string;
  descriptiveName: string;
  currencyCode: string;
  timeZone: string;
  status: string;
  manager: boolean;
  testAccount: boolean;
  resourceName: string;
  parentMccId?: string;
}

export interface ListAccessibleCustomersResponse {
  resourceNames: string[];
}

export async function listAccessibleCustomers(
  opts: AdsRequestOptions
): Promise<{ resourceNames: string[] }> {
  const res = await adsGet<ListAccessibleCustomersResponse>(
    'customers:listAccessibleCustomers',
    opts
  );
  return res.data;
}

export async function getCustomer(
  customerId: string,
  opts: AdsRequestOptions
): Promise<CustomerInfo> {
  const clean = customerId.replace(/-/g, '');

  const body = {
    query: `SELECT customer.id, customer.descriptive_name, customer.currency_code, customer.time_zone, customer.status, customer.manager, customer.test_account, customer.resource_name FROM customer LIMIT 1`,
  };

  const res = await adsPost<{ results: Array<{ customer: Record<string, string | boolean> }> }>(
    `customers/${clean}/googleAds:search`,
    opts,
    body
  );

  const row = res.data.results?.[0]?.customer ?? {};
  const resourceName = String(row['resourceName'] ?? `customers/${clean}`);
  const manager = Boolean(row['manager']);

  let parentMccId: string | undefined;

  // For customer accounts (non-manager), try to get the parent manager
  if (!manager) {
    try {
      const hierarchyBody = {
        query: `SELECT customer_client.manager_link_id, customer_client.resource_name FROM customer_client WHERE customer_client.client_customer = '${resourceName}' LIMIT 1`,
      };
      const hierarchyRes = await adsPost<{ results: Array<{ customerClient: Record<string, string> }> }>(
        `customers/${clean}/googleAds:search`,
        opts,
        hierarchyBody
      );

      const clientRow = hierarchyRes.data.results?.[0]?.customerClient ?? {};
      const managerResourceName = clientRow['managerLinkId'];
      if (managerResourceName && managerResourceName.includes('/')) {
        // Extract manager ID from link like: customers/4162140009/customerManagerLinks/12345
        const match = managerResourceName.match(/customers\/(\d+)\//);
        if (match) {
          parentMccId = match[1];
        }
      }
    } catch {
      // Hierarchy lookup failed, continue without parent
      parentMccId = undefined;
    }
  }

  return {
    id: String(row['id'] ?? clean),
    descriptiveName: String(row['descriptiveName'] ?? ''),
    currencyCode: String(row['currencyCode'] ?? ''),
    timeZone: String(row['timeZone'] ?? ''),
    status: String(row['status'] ?? ''),
    manager: manager,
    testAccount: Boolean(row['testAccount']),
    resourceName,
    parentMccId,
  };
}

export interface CreateCustomerClientInput {
  managerCustomerId: string;
  accountName: string;
  currency: string;
  timezone: string;
}

export async function createCustomerClient(
  input: CreateCustomerClientInput,
  opts: AdsRequestOptions
): Promise<{ resourceName: string }> {
  assertTestModeAllowed(input.managerCustomerId);

  const clean = input.managerCustomerId.replace(/-/g, '');

  const res = await adsPost<{ resourceName: string }>(
    `customers/${clean}:createCustomerClient`,
    opts,
    {
      customerClient: {
        descriptiveName: input.accountName,
        currencyCode: input.currency,
        timeZone: input.timezone,
      },
    }
  );

  return { resourceName: res.data.resourceName };
}

export type AccessRole = 'STANDARD' | 'ADMIN' | 'READ_ONLY' | 'EMAIL_ONLY';

export interface InviteUserInput {
  customerId: string;
  emailAddress: string;
  accessRole: AccessRole;
}

export async function inviteUser(
  input: InviteUserInput,
  opts: AdsRequestOptions
): Promise<{ resourceName: string }> {
  const clean = input.customerId.replace(/-/g, '');

  const res = await adsPost<{ result: { resourceName: string } }>(
    `customers/${clean}/customerUserAccessInvitations:mutate`,
    opts,
    {
      operation: {
        create: {
          emailAddress: input.emailAddress,
          accessRole: input.accessRole,
        },
      },
    }
  );

  return { resourceName: res.data.result.resourceName };
}
