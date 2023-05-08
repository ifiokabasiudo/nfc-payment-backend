import { model, Schema } from "mongoose";

const schema = {
  amount: String,
  orderId: String,
  fromUid: String,
  toUid: String,
};

const collectionSchema = new Schema(schema, { timestamps: true });

export default model("commissions", collectionSchema);
