import ApiLog from '../models/ApiLog';
import { Types } from 'mongoose';

export interface LogApiCallParams {
  userId: Types.ObjectId;
  customerId: string;
  actionType: string;
  service: string;
  method: string;
  requestSummary: string;
  responseStatus: number;
  responseMessage?: string;
  googleRequestId?: string;
}

export async function logApiCall(params: LogApiCallParams): Promise<void> {
  try {
    await ApiLog.create(params);
  } catch (err) {
    console.error('[apiLogger] Failed to write log:', err);
  }
}
