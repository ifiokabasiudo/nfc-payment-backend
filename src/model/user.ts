import { model, Schema } from "mongoose";
import { decryptText, encryptText } from "../utils/utility";

export interface UserInput {
  email: string;
  username: string;
  securityPassword: string;
  role: string;
  password: string;
}

export interface VerificationInput {
  email: string;
  verificationCode: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface GoolgeLoginInput {
  username: string;
  googleId: string;
  idToken: string;
}

export interface UserPWResetInput {
  email: string;
  resetPasswordToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserPWChangeInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserData {
  _id: string;
  email: string;
  uid: string;
  firstName: string;
  lastName: string;
  username: string;
  wallet: object;
  address: string;
  mobileNumber: string;
  password: string;
  securityPassword: string;
  status: string;
  rate?:number;
  googleId?: string;
  deploymentLink?:string;
  authProvider?: string;
  verificationCode?: string;
  balance: string;
  balInSale: string;
  balInWithdrawal: string;
  balInWithdrawUSDT: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  resetPasswordToken?: string;
  tokenCreatedAt?: string;
  selectedChannel?: string;
  verificationCreatedAt?: string;
  connectedWallet: any;
  selling: boolean;
  avatar: string;
  commission: string;
  coverImage: string;
  bio: string;
  kycStatus: string;
  mining: string;
  mStartTime: string;
  withdrawable:string;
  balanceUSDT: string;
  rewardUSDT: string;
}

export type KycStatus = "PENDING" | "ACCEPTED" | "REJECTED";

const schema = {
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    set: encryptText,
    get: decryptText,
  },
  uid: {
    type: String,
    required: true,
    unique: true,
  },
  wallet: {
    type: Object,
    required: true,
  },
  address: {
    type: String,
    required: true,
    unique: true,
  },
  firstName: { type: String },
  lastName: { type: String },
  username: { type: String, required: true },
  mobileNumber: { type: String },
  commission: { type: String },
  selectedChannel: { type: String },
  selling: { type: String, default: "0" },

  mining: { type: String, default: "0" },
  mStartTime: { type: Date, default: null },
  withdrawable: { type: String, default: "0" },
  balanceUSDT: { type: String, default: "0" },
  rewardUSDT: { type: String, default: "0" },

  bio: { type: String },
  balance: { type: String, default: "0" },
  rate: { type: Number, default: 290 },
  deploymentLink: { type: String },
  balInSale: { type: String, default: "0" },
  balInWithdrawal: { type: String, default: "0" },
  balInWithdrawUSDT: { type: String, default: "0" },
  password: {
    type: String,
  },
  securityPassword: {
    type: String,
  },
  googleId: {
    type: String,
    default: "null",
  },
  role: {
    type: String,
    enum: ["USER", "ADMIN", "MERCHANT", "SUPERADMIN"],
    default: "USER",
  },
  authProvider: {
    type: String,
    enum: ["GOOGLE", "EMAIL"],
    default: "EMAIL",
  },

  // Status 0 = Not verified, 1 = active, 2 = inactive
  status: {
    type: String,
    enum: ["ACTIVE", "INACTIVE", "DELETED", "BLOCKED"],
    default: "INACTIVE",
  },
  verificationCode: String,
  resetPasswordToken: String,
  tokenCreatedAt: { type: Date, default: null },
  verificationCreatedAt: { type: Date, default: null },
  newEmail: {
    type: String,
    unique: true,
    trim: true,
    lowercase: true,
    set: encryptText,
    get: decryptText,
  },
  avatar: String,
  coverImage: String,
  kycStatus: {
    type: String,
    enum: ["NULL", "PENDING", "ACCEPTED", "REJECTED"],
    default: "NULL",
  },
};

const userSchema = new Schema(schema, {
  toObject: { getters: true },
  toJSON: { getters: true },
  timestamps: true,
});

export default model<UserData>("user", userSchema);
