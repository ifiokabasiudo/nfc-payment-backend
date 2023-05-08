"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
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
const collectionSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("cc", collectionSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2MuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJtb2RlbC9jYy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLHVDQUF5QztBQUV6QyxNQUFNLE1BQU0sR0FBRztJQUNiLEdBQUcsRUFBRSxNQUFNO0lBQ1gsUUFBUSxFQUFFLE1BQU07SUFDaEIsYUFBYSxFQUFFLE1BQU07SUFDckIsV0FBVyxFQUFFLE1BQU07SUFDbkIsV0FBVyxFQUFFLE1BQU07SUFDbkIsTUFBTSxFQUFFO1FBQ04sSUFBSSxFQUFFLE1BQU07UUFDWixJQUFJLEVBQUUsQ0FBQyxRQUFRLEVBQUUsVUFBVSxFQUFFLFNBQVMsQ0FBQztRQUN2QyxPQUFPLEVBQUUsUUFBUTtLQUNsQjtDQUNGLENBQUM7QUFFRixNQUFNLGdCQUFnQixHQUFHLElBQUksaUJBQU0sQ0FBQyxNQUFNLEVBQUUsRUFBRSxVQUFVLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUVsRSxrQkFBZSxJQUFBLGdCQUFLLEVBQUMsSUFBSSxFQUFFLGdCQUFnQixDQUFDLENBQUMifQ==