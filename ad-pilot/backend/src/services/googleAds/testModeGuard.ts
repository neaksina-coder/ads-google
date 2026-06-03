import { env } from '../../config/env';
import { createError } from '../../middleware/errorHandler';

export function assertTestModeAllowed(customerId: string): void {
  if (!customerId || !customerId.trim()) {
    throw createError('customerId is required', 400, 'MISSING_PARAM');
  }
}

export function assertBasicAccessApproved(): void {
  if (!env.BASIC_ACCESS_APPROVED) {
    throw createError(
      'This action requires Basic Access approval. Set BASIC_ACCESS_APPROVED=true when approved.',
      403,
      'DEVELOPER_TOKEN_NOT_APPROVED'
    );
  }
}
