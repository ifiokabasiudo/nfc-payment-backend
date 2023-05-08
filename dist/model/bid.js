"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    nftId: String,
    userId: String,
    auctionId: { type: String },
    saleCoin: { type: Number },
    bidAmount: { type: String },
    bidderAddress: { type: String },
    bidderId: String,
    transactionHash: String,
    status: { type: String, enum: ["BID", "ALLOTED", "REFUNDED", "REJECTED"], default: "BID" },
};
const biddingSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("bid", biddingSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmlkLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsibW9kZWwvYmlkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsdUNBQXlDO0FBRXpDLE1BQU0sTUFBTSxHQUFHO0lBQ2IsS0FBSyxFQUFFLE1BQU07SUFDYixNQUFNLEVBQUUsTUFBTTtJQUNkLFNBQVMsRUFBQyxFQUFFLElBQUksRUFBQyxNQUFNLEVBQUM7SUFDeEIsUUFBUSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRTtJQUMxQixTQUFTLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFO0lBQzNCLGFBQWEsRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUU7SUFDL0IsUUFBUSxFQUFFLE1BQU07SUFDaEIsZUFBZSxFQUFFLE1BQU07SUFDdkIsTUFBTSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsQ0FBQyxLQUFLLEVBQUMsU0FBUyxFQUFDLFVBQVUsRUFBQyxVQUFVLENBQUMsRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFO0NBQ3hGLENBQUM7QUFFRixNQUFNLGFBQWEsR0FBRyxJQUFJLGlCQUFNLENBQUMsTUFBTSxFQUFFLEVBQUUsVUFBVSxFQUFFLElBQUksRUFBQyxDQUFDLENBQUM7QUFFOUQsa0JBQWUsSUFBQSxnQkFBSyxFQUFDLEtBQUssRUFBRSxhQUFhLENBQUMsQ0FBQyJ9