"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const schema = {
    amount: String,
    tx: String,
    from: String,
    to: String,
    withdrawn: Boolean,
    event: Object,
};
const collectionSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("usdt", collectionSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidXNkdC5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbIm1vZGVsL3VzZHQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBeUM7QUFFekMsTUFBTSxNQUFNLEdBQUc7SUFDYixNQUFNLEVBQUUsTUFBTTtJQUNkLEVBQUUsRUFBRSxNQUFNO0lBQ1YsSUFBSSxFQUFFLE1BQU07SUFDWixFQUFFLEVBQUUsTUFBTTtJQUNWLFNBQVMsRUFBRSxPQUFPO0lBQ2xCLEtBQUssRUFBRSxNQUFNO0NBQ2QsQ0FBQztBQUVGLE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxpQkFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLFVBQVUsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBRWxFLGtCQUFlLElBQUEsZ0JBQUssRUFBQyxNQUFNLEVBQUUsZ0JBQWdCLENBQUMsQ0FBQyJ9