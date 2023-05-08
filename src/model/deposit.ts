import { model, Schema } from "mongoose";

const schema = {
  amount: String,
  tx: String,
  from: String,
  to: String,
  rate: String,
  value: String,
  event: Object,
};

const collectionSchema = new Schema(schema, { timestamps: true });

export default model("deposit", collectionSchema);
