"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    nftId: String,
    liked: { type: Boolean, default: false },
    userId: String,
};
const nftLikeSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("nftLike", nftLikeSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0TGlrZXMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJtb2RlbC9uZnRMaWtlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLHVDQUF5QztBQUV6QyxNQUFNLE1BQU0sR0FBRztJQUNiLEtBQUssRUFBRSxNQUFNO0lBQ2IsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFO0lBQ3hDLE1BQU0sRUFBRSxNQUFNO0NBQ2YsQ0FBQztBQUVGLE1BQU0sYUFBYSxHQUFHLElBQUksaUJBQU0sQ0FBQyxNQUFNLEVBQUUsRUFBRSxVQUFVLEVBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUU5RCxrQkFBZSxJQUFBLGdCQUFLLEVBQUMsU0FBUyxFQUFFLGFBQWEsQ0FBQyxDQUFDIn0=