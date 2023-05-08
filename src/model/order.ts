import { model, Schema } from "mongoose";

export interface data {
  amount: string;
  orderId:  String;
  creatorUid?: String;
  creatorId?: String;
  creatorUsername?: String;
  reqUsername: String;
  reqId: String;
  reqUid: String;
  metaData?: any;
  endTime: Date;
  startTime: Date;
  appeal?: Object;
  collectionChannel: Object;
  type: String;
  status: String;
  createdAt: string;
  updatedAt: string;
}

const schema = {
  amount: String,
  orderId: { type: String, required: true, unique: true },
  creatorUid: String,
  creatorId: String,
  endTime: Date,
  startTime: Date,
  creatorUsername: String,
  reqUsername: String,
  reqId: String,
  reqUid: String,
  metaData: Object,
  appeal: Object,
  collectionChannel: Object,
  type: { type: String, enum: ["BUY","WITHDRAW","SELL", "RECHARGE"], default: "SELL" },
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

export default model<data>("orders", collectionSchema);
