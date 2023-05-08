import { model, Schema } from "mongoose";

const schema = {
  amount: String,
  tx: String,
  from: String,
  to: String,
  withdrawn: Boolean,
  event: Object,
};

const collectionSchema = new Schema(schema, { timestamps: true });

export default model("usdt", collectionSchema);
