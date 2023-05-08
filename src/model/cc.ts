import { model, Schema } from "mongoose";

const schema = {
  uid: String,
  bankName: String,
  accountNumber: String,
  accountName: String,
  bankLogoUrl: String,
  status: {
    type: String,
    enum: ["ACTIVE", "INACTIVE", "DELETED"],
    default: "ACTIVE",
  },
};

const collectionSchema = new Schema(schema, { timestamps: true });

export default model("cc", collectionSchema);
