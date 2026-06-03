import { Schema, model, Document, Types } from 'mongoose';

export interface IReportQuery extends Document {
  userId: Types.ObjectId;
  customerId: string;
  reportType: string;
  gaql: string;
  dateRange: { startDate: string; endDate: string };
  createdAt: Date;
}

const ReportQuerySchema = new Schema<IReportQuery>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: String, required: true },
    reportType: { type: String, required: true },
    gaql: { type: String, required: true },
    dateRange: {
      startDate: { type: String, required: true },
      endDate: { type: String, required: true },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default model<IReportQuery>('ReportQuery', ReportQuerySchema);
