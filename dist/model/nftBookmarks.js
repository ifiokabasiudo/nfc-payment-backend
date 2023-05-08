"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    nftId: String,
    bookmarked: { type: Boolean, default: false },
    userId: String,
};
const nftLikeSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("nftBookmarks", nftLikeSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0Qm9va21hcmtzLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsibW9kZWwvbmZ0Qm9va21hcmtzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsdUNBQXlDO0FBRXpDLE1BQU0sTUFBTSxHQUFHO0lBQ2IsS0FBSyxFQUFFLE1BQU07SUFDYixVQUFVLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUU7SUFDN0MsTUFBTSxFQUFFLE1BQU07Q0FDZixDQUFDO0FBRUYsTUFBTSxhQUFhLEdBQUcsSUFBSSxpQkFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLFVBQVUsRUFBRSxJQUFJLEVBQUMsQ0FBQyxDQUFDO0FBRTlELGtCQUFlLElBQUEsZ0JBQUssRUFBQyxjQUFjLEVBQUUsYUFBYSxDQUFDLENBQUMifQ==