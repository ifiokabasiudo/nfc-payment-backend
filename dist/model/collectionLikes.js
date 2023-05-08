"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    collectionId: String,
    liked: { type: Boolean, default: false },
    userId: String,
};
const collectionLikeSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("collectionLike", collectionLikeSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbkxpa2VzLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsibW9kZWwvY29sbGVjdGlvbkxpa2VzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsdUNBQXlDO0FBRXpDLE1BQU0sTUFBTSxHQUFHO0lBQ2IsWUFBWSxFQUFFLE1BQU07SUFDcEIsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFO0lBQ3hDLE1BQU0sRUFBRSxNQUFNO0NBQ2YsQ0FBQztBQUVGLE1BQU0sb0JBQW9CLEdBQUcsSUFBSSxpQkFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLFVBQVUsRUFBRSxJQUFJLEVBQUMsQ0FBQyxDQUFDO0FBRXJFLGtCQUFlLElBQUEsZ0JBQUssRUFBQyxnQkFBZ0IsRUFBRSxvQkFBb0IsQ0FBQyxDQUFDIn0=