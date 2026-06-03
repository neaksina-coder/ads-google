import { adsPost, AdsRequestOptions } from './client';

export type UserListOperation =
  | { create: Record<string, unknown> }
  | { update: Record<string, unknown>; updateMask: string }
  | { remove: string };

export type UserListCustomerTypeOperation =
  | { create: Record<string, unknown> }
  | { remove: string };

export async function mutateUserLists(
  customerId: string,
  operations: UserListOperation[],
  opts: AdsRequestOptions
): Promise<{ results: Array<{ resourceName: string }>; requestId?: string }> {
  const clean = customerId.replace(/-/g, '');

  const res = await adsPost<{ results: Array<{ resourceName: string }> }>(
    `customers/${clean}/userLists:mutate`,
    opts,
    { operations }
  );

  return { results: res.data.results ?? [], requestId: res.requestId };
}

export async function mutateUserListCustomerTypes(
  customerId: string,
  operations: UserListCustomerTypeOperation[],
  opts: AdsRequestOptions
): Promise<{ results: Array<{ resourceName: string }>; requestId?: string }> {
  const clean = customerId.replace(/-/g, '');

  const res = await adsPost<{ results: Array<{ resourceName: string }> }>(
    `customers/${clean}/userListCustomerTypes:mutate`,
    opts,
    { operations }
  );

  return { results: res.data.results ?? [], requestId: res.requestId };
}
