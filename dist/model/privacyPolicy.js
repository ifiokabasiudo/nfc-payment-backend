"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = { content: { type: String, required: true } };
const privacyPolicySchema = new mongoose_1.Schema(schema);
exports.default = (0, mongoose_1.model)("privacyPolicy", privacyPolicySchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicHJpdmFjeVBvbGljeS5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbIm1vZGVsL3ByaXZhY3lQb2xpY3kudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBeUM7QUFPekMsTUFBTSxNQUFNLEdBQUcsRUFBRSxPQUFPLEVBQUUsRUFBRSxJQUFJLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsRUFBRSxDQUFDO0FBRTdELE1BQU0sbUJBQW1CLEdBQUcsSUFBSSxpQkFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO0FBRS9DLGtCQUFlLElBQUEsZ0JBQUssRUFBZ0IsZUFBZSxFQUFFLG1CQUFtQixDQUFDLENBQUMifQ==