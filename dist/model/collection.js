"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    ownerId: String,
    totalLike: Number,
    nftCount: Number,
    image: String,
    title: {
        type: String,
        required: true,
    },
    collectionData: [Object],
    status: { type: String, enum: ["ACTIVE", "INACTIVE", "DELETED"], default: "ACTIVE" },
};
const collectionSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("collection", collectionSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbIm1vZGVsL2NvbGxlY3Rpb24udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBeUM7QUFFekMsTUFBTSxNQUFNLEdBQUc7SUFDYixPQUFPLEVBQUUsTUFBTTtJQUNmLFNBQVMsRUFBRSxNQUFNO0lBQ2pCLFFBQVEsRUFBRSxNQUFNO0lBQ2hCLEtBQUssRUFBQyxNQUFNO0lBQ1osS0FBSyxFQUFFO1FBQ0wsSUFBSSxFQUFFLE1BQU07UUFDWixRQUFRLEVBQUUsSUFBSTtLQUNmO0lBQ0QsY0FBYyxFQUFFLENBQUMsTUFBTSxDQUFDO0lBQ3hCLE1BQU0sRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsSUFBSSxFQUFFLENBQUMsUUFBUSxFQUFFLFVBQVUsRUFBQyxTQUFTLENBQUMsRUFBRSxPQUFPLEVBQUUsUUFBUSxFQUFFO0NBQ3BGLENBQUM7QUFFRixNQUFNLGdCQUFnQixHQUFHLElBQUksaUJBQU0sQ0FBQyxNQUFNLEVBQUUsRUFBRSxVQUFVLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUVsRSxrQkFBZSxJQUFBLGdCQUFLLEVBQUMsWUFBWSxFQUFFLGdCQUFnQixDQUFDLENBQUMifQ==