import { model, Schema } from "mongoose";

export interface data {
  amount: String;
  txId:  String;
  senderUid?: String;
  receiverUid?: String;
  senderName?: String;
  receiverName?: String;
  for?: String;
  type?: String;
  status?: String;
}

const schema = {
  amount: String,
  txId: { type: String, required: true, unique: true },
  senderUid: String,
  receiverUid: String,
  senderName: String,
  receiverName: String,
  type: {
    type: String,
    enum: ["MACHINE", "APP"],
    default: "MACHINE",
  },
  for: String,
  status: {
    type: String,
    enum: ["CANCELLED", "SUCCESS","APPEALED","REJECTED"],
    default: "SUCCESS",
  },
};

const collectionSchema = new Schema(schema, { 
  toObject: { getters: true },
  toJSON: { getters: true },
  timestamps: true });

export default model<data>("tx", collectionSchema);
