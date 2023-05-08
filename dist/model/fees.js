"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const uuid_1 = require("uuid");
const schema = {
    feesId: {
        type: String,
        default: uuid_1.v4,
        index: true
    },
    fees: Object,
    capacity: {
        type: Number
    },
    royalty: {
        type: Number
    },
    adminFee: {
        type: Number
    },
    usage: {
        type: String
    },
    ip: [
        {
            type: String
        }
    ]
};
const feeSchema = new mongoose_1.Schema(schema, { timestamps: true });
exports.default = (0, mongoose_1.model)("fee", feeSchema);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmVlcy5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbIm1vZGVsL2ZlZXMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx1Q0FBeUM7QUFDekMsK0JBQW9DO0FBc0JwQyxNQUFNLE1BQU0sR0FBRztJQUNiLE1BQU0sRUFBRTtRQUNOLElBQUksRUFBRSxNQUFNO1FBQ1osT0FBTyxFQUFFLFNBQU07UUFDZixLQUFLLEVBQUUsSUFBSTtLQUNaO0lBQ0QsSUFBSSxFQUFFLE1BQU07SUFDWixRQUFRLEVBQUU7UUFDUixJQUFJLEVBQUUsTUFBTTtLQUNiO0lBQ0QsT0FBTyxFQUFFO1FBQ1AsSUFBSSxFQUFFLE1BQU07S0FDYjtJQUNELFFBQVEsRUFBRTtRQUNSLElBQUksRUFBRSxNQUFNO0tBQ2I7SUFDRCxLQUFLLEVBQUU7UUFDTCxJQUFJLEVBQUUsTUFBTTtLQUNiO0lBQ0QsRUFBRSxFQUFFO1FBQ0Y7WUFDRSxJQUFJLEVBQUUsTUFBTTtTQUNiO0tBQ0Y7Q0FDRixDQUFDO0FBRUYsTUFBTSxTQUFTLEdBQUcsSUFBSSxpQkFBTSxDQUFDLE1BQU0sRUFBRSxFQUFFLFVBQVUsRUFBRyxJQUFJLEVBQUMsQ0FBQyxDQUFDO0FBRTNELGtCQUFlLElBQUEsZ0JBQUssRUFBQyxLQUFLLEVBQUUsU0FBUyxDQUFDLENBQUMifQ==