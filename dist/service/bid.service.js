"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bidHistoryPipeline = exports.addBid = exports.highestBidPipeline = void 0;
const bid_1 = __importDefault(require("../model/bid"));
const highestBidPipeline = (nftId) => {
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { nftId, status: "BID" } },
        {
            $lookup: {
                let: { "bidderId": { "$toObjectId": "$bidderId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$bidderId"] } } }
                ],
                as: "userData"
            }
        },
        { $unwind: "$userData" },
        {
            $project: {
                nftId: 1,
                saleCoin: 1,
                bidAmount: { $toDouble: "$bidAmount" },
                bidderId: 1,
                createdAt: 1, updatedAt: 1,
                email: "$userData.email",
                username: "$userData.username",
                transactionHash: 1,
            },
        },
        { $sort: { bidAmount: -1 } },
        { $limit: 1 },
    ];
    return pipeline;
};
exports.highestBidPipeline = highestBidPipeline;
const addBid = (purchaseData) => __awaiter(void 0, void 0, void 0, function* () {
    return new Promise((resolve, reject) => {
        try {
            const ownerAdded = new bid_1.default(purchaseData);
            const addedOwner = Promise.resolve(ownerAdded.save());
            resolve(addedOwner);
        }
        catch (err) {
            reject(err);
        }
    });
});
exports.addBid = addBid;
const bidHistoryPipeline = (art_work_id, extraParams, count) => {
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { art_work_id, auction_ended: false } },
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "user_id",
                as: "userData",
            },
        },
        { $unwind: "$userData" },
        {
            $lookup: {
                from: "coins",
                let: { coin_id: "$sale_coin" },
                pipeline: [
                    { $match: { $expr: { $in: ["$$coin_id", "$coins.id"] } } },
                    { $unwind: "$coins" },
                    { $match: { $expr: { $eq: ["$coins.id", "$$coin_id"] } } },
                ],
                as: "coinData",
            },
        },
        {
            $project: {
                art_work_id: 1,
                sale_coin: 1,
                sale_price: { $toDouble: "$sale_price" },
                user_id: 1,
                bid_id: 1,
                updatedAt: 1,
                transactionHash: "$transactionHash.transactionHash",
                coin_id: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coin_name: { $arrayElemAt: ["$coinData.coins.coin_name", 0] },
                email: "$userData.email",
                nickname: "$userData.nickname",
                profile_image: "$userData.profile_image",
            },
        },
        { $sort: { updatedAt: -1 } },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.bidHistoryPipeline = bidHistoryPipeline;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmlkLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJzZXJ2aWNlL2JpZC5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHVEQUFvQztBQUU3QixNQUFNLGtCQUFrQixHQUFHLENBQUMsS0FBYSxFQUFFLEVBQUU7SUFDbEQsSUFBSSxRQUFRLEdBQUcsRUFBRSxDQUFDO0lBQ2xCLFFBQVEsR0FBRztRQUNULEdBQUcsUUFBUTtRQUNYLEVBQUUsTUFBTSxFQUFFLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxLQUFLLEVBQUUsRUFBRTtRQUNwQztZQUNFLE9BQU8sRUFBRTtnQkFDUCxHQUFHLEVBQUUsRUFBRSxVQUFVLEVBQUUsRUFBRSxhQUFhLEVBQUUsV0FBVyxFQUFFLEVBQUU7Z0JBQ25ELElBQUksRUFBRSxPQUFPO2dCQUNiLFFBQVEsRUFBRTtvQkFDUixFQUFFLE1BQU0sRUFBRSxFQUFFLE9BQU8sRUFBRSxFQUFFLEtBQUssRUFBRSxDQUFDLE1BQU0sRUFBRSxZQUFZLENBQUMsRUFBRSxFQUFFLEVBQUU7aUJBQzNEO2dCQUNELEVBQUUsRUFBRSxVQUFVO2FBQ2Y7U0FDRjtRQUNELEVBQUUsT0FBTyxFQUFFLFdBQVcsRUFBRTtRQUN4QjtZQUNFLFFBQVEsRUFBRTtnQkFDUixLQUFLLEVBQUUsQ0FBQztnQkFDUixRQUFRLEVBQUUsQ0FBQztnQkFDWCxTQUFTLEVBQUUsRUFBRSxTQUFTLEVBQUUsWUFBWSxFQUFFO2dCQUN0QyxRQUFRLEVBQUUsQ0FBQztnQkFDWCxTQUFTLEVBQUUsQ0FBQyxFQUFDLFNBQVMsRUFBRSxDQUFDO2dCQUd6QixLQUFLLEVBQUUsaUJBQWlCO2dCQUN4QixRQUFRLEVBQUUsb0JBQW9CO2dCQUM5QixlQUFlLEVBQUUsQ0FBQzthQUNuQjtTQUNGO1FBQ0QsRUFBRSxLQUFLLEVBQUUsRUFBRSxTQUFTLEVBQUUsQ0FBQyxDQUFDLEVBQUUsRUFBRTtRQUM1QixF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