"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    title: { type: String, required: true },
    content: { type: String, required: true },
    views: { type: Number, required: true },
    no: { type: Number, required: true },
};
const noticeSchema = new mongoose_1.Schema(schema, {
    timestamps: true,
});
exports.default = (0, mongoose_1.model)("notice", noticeSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibm90aWNlLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsibW9kZWwvbm90aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsdUNBQXlDO0FBU3pDLE1BQU0sTUFBTSxHQUFHO0lBQ2IsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO0lBQ3ZDLE9BQU8sRUFBRSxFQUFFLElBQUksRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRTtJQUN6QyxLQUFLLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUU7SUFDdkMsRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO0NBQ3JDLENBQUM7QUFFRixNQUFNLFlBQVksR0FBRyxJQUFJLGlCQUFNLENBQUMsTUFBTSxFQUFFO0lBQ3RDLFVBQVUsRUFBRSxJQUFJO0NBQ2pCLENBQUMsQ0FBQztBQUVILGtCQUFlLElBQUEsZ0JBQUssRUFBUyxRQUFRLEVBQUUsWUFBWSxDQUFDLENBQUMifQ==