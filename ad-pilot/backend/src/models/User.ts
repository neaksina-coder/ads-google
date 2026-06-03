import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  googleId: string;
  email: string;
  refreshToken: string;
  accessToken: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    googleId: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    refreshToken: { type: String, default: '' },
    accessToken: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default model<IUser>('User', UserSchema);
