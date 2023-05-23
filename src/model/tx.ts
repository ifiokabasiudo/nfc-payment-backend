import { model, Schema } from "mongoose";

export interface data {
  amount: String;
  txId:  String;
  senderUid?: String;
  receiverUid?: String;
  for?: String;
  status?: String;
}

const schema = {
  amount: String,
  txId: { type: String, required: true, unique: true },
  senderUid: String,
  receiverUid: String,
  for: String,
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

export default model<data>("tx", collectionSchema);
