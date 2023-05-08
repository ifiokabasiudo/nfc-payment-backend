import { model, Schema } from "mongoose";

export interface data {
  amount: string;
  address: string;
  orderId:  String;
  reqUsername: String;
  reqId: String;
  reqUid: String;
  type: String;
  metaData?: any;
  status:string;
  createdAt: string;
  updatedAt: string;
}

const schema = {
  amount: String,
  address: String,
  orderId: { type: String, required: true, unique: true },
  reqUsername: String,
  reqId: String,
  reqUid: String,
  type: String,
  metaData: Object,
  status: {
    type: String,
    enum: ["ACTIVE", "CANCELLED","OPEN", "SUCCESS","PAYED","APPEALED","REJECTED"],
    default: "ACTIVE",
  },
};

const collectionSchema = new Schema(schema, { 
  toObject: { getters: true },
  toJSON: { getters: true },
  timestamps: true });

export default model<data>("with", collectionSchema);
