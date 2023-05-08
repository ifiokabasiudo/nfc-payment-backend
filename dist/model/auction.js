"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    ownerId: String,
    nftId: String,
    auctionEndHours: { type: Number },
    auctionEndTime: { type: Date },
    auctionStartPrice: { type: String },
    auctionEnded: { type: Boolean, default: false },
};
const auctionSchema = new mongoose_1.Schema(schema, {
    toObject: { getters: true },
    toJSON: { getters: true },
    timestamps: true
});
exports.default = (0, mongoose_1.model)("auction", auctionSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXVjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbIm1vZGVsL2F1Y3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBeUM7QUFjekMsTUFBTSxNQUFNLEdBQUc7SUFDYixPQUFPLEVBQUUsTUFBTTtJQUNmLEtBQUssRUFBRSxNQUFNO0lBQ2IsZUFBZSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtJQUNqQyxjQUFjLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFO0lBQzlCLGlCQUFpQixFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtJQUNuQyxZQUFZLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUU7Q0FDaEQsQ0FBQztBQUVGLE1BQU0sYUFBYSxHQUFHLElBQUksaUJBQU0sQ0FBQyxNQUFNLEVBQUU7SUFDdkMsUUFBUSxFQUFFLEVBQUUsT0FBTyxFQUFFLElBQUksRUFBRTtJQUMzQixNQUFNLEVBQUUsRUFBRSxPQUFPLEVBQUUsSUFBSSxFQUFFO0lBQ3pCLFVBQVUsRUFBRSxJQUFJO0NBQ2pCLENBQUMsQ0FBQztBQUVILGtCQUFlLElBQUEsZ0JBQUssRUFBYyxTQUFTLEVBQUUsYUFBYSxDQUFDLENBQUMifQ==