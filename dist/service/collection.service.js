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
exports.getMyCollectionListPipeline1 = exports.getMyCollectionListPipelineY = exports.getMyCollectionListPipeline = exports.getMyCollectionListPipelineX = exports.getMyCollectixonListPipeline = exports.addUserCollection = void 0;
const logger_1 = require("../config/logger");
const collection_1 = __importDefault(require("../model/collection"));
const addUserCollection = (collection) => __awaiter(void 0, void 0, void 0, function* () {
    return new Promise((resolve, reject) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const collectionCreate = new collection_1.default(collection);
            const addedCollection = yield Promise.resolve(collectionCreate.save());
            resolve(addedCollection);
        }
        catch (err) {
            reject(err);
        }
    }));
});
exports.addUserCollection = addUserCollection;
const getMyCollectixonListPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.ownerId) {
        pipeline = [
            ...pipeline,
            { $match: { ownerId: filter.ownerId, status: "ACTIVE" } },
        ];
    }
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [
            ...pipeline,
            { $sort: { total_likes: Number(filter.orderBy) } },
        ];
    }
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
exports.getMyCollectixonListPipeline = getMyCollectixonListPipeline;
const getMyCollectionListPipelineX = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.userId) {
        pipeline = [
            ...pipeline,
            { $match: { ownerId: filter.userId, status: "ACTIVE" } },
        ];
    }
    if (filter.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { $toString: "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$collectionId", "$$collectionId"] },
                                        { $eq: ["$liked", true] },
                                        {
                                            $eq: ["$userId", filter.authUserId],
                                        },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isLiked",
                },
            },
            {
                $addFields: {
                    isLiked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isLiked" }, 0] },
                            then: true,
                            else: false,
                        },
                    },
                },
            },
        ];
    }
    pipeline = [
        ...pipeline,
        { $match: { status: "ACTIVE" } },
        {
            $lookup: {
                let: { userObjId: { $toObjectId: "$ownerId" } },
                from: "users",
                pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$userObjId"] } } }],
                as: "userData",
            },
        },
        {
            $lookup: {
                let: { nftObjId: { $toObjectId: "$collectionData.nftId" } },
                from: "nfts",
                pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$nftObjId"] } } }],
                as: "nftData",
            },
        },
        { $unwind: "$nftData" },
        {
            $lookup: {
                from: "coins",
                let: { coinId: "$nftData.saleCoin" },
                pipeline: [
                    { $match: { $expr: { $in: ["$$coinId", "$coins.id"] } } },
                    { $unwind: "$coins" },
                    { $match: { $expr: { $eq: ["$coins.id", "$$coinId"] } } },
                ],
                as: "coinData",
            },
        },
        {
            $group: {
                _id: "$_id",
                isLiked: { $first: "$isLiked" },
                userId: { $first: "$userId" },
                title: { $first: "$title" },
                collectionData: {
                    $push: {
                        _id: "$nftData._id",
                        userId: "$nftData.ownerId",
                        title: "$nftData.title",
                        nftCategory: "$nftData.nftCategory",
                        formOfSale: "$nftData.formOfSale",
                        totalSaleQuantity: "$nftData.totalSaleQuantity",
                        contractType: "$nftData.contractType",
                        contractAddress: "$nftData.contractAddress",
                        files: "$nftData.file",
                        saleCoin: "$nftData.saleCoin",
                        mintNft: "$nftData.mintNft",
                        fixedPrice: "$nftData.fixedPrice",
                        description: "$nftData.description",
                        royalty: "$nftData.royalty",
                        mintResponse: "$nftData.mintResponse",
                        nftToken: "$nftData.nftToken",
                        createdAt: "$nftData.createdAt",
                        coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                        coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                    },
                },
                collectionId: { $first: "$collectionId" },
                createdAt: { $first: "$createdAt" },
                updatedAt: { $first: "$updatedAt" },
                userData: { $first: "$userData" },
            },
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { $toString: "$_id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$collectionId", "$$collectionId"] },
                                    { $eq: ["$liked", true] },
                                ],
                            },
                        },
                    },
                ],
                as: "collectionLikes",
            },
        },
        {
            $project: {
                _id: 1,
                user_id: 1,
                isLiked: 1,
                title: 1,
                collectionData: 1,
                collectionId: 1,
                createdAt: 1,
                updatedAt: 1,
                totalLikes: { $size: "$collectionLikes" },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    //email: { $arrayElemAt: ["$userData.email", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                },
            },
        },
        {
            $match: {
                $or: [{ title: { $regex: search, $options: "i" } }],
            },
        },
    ];
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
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
exports.getMyCollectionListPipelineX = getMyCollectionListPipelineX;
const getMyCollectionListPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.ownerId) {
        pipeline = [...pipeline, { $match: { ownerId: filter.ownerId } }];
    }
    if (filter._id) {
        pipeline = [...pipeline, { $match: { _id: filter._id } }];
    }
    if (filter.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { $toString: "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$collectionId", "$$collectionId"] },
                                        { $eq: ["$liked", true] },
                                        {
                                            $eq: ["$userId", filter.authUserId],
                                        },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isLiked",
                },
            },
            {
                $addFields: {
                    isLiked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isLiked" }, 0] },
                            then: true,
                            else: false,
                        },
                    },
                },
            },
        ];
    }
    pipeline = [
        ...pipeline,
        { $match: { status: "ACTIVE" } },
        {
            $lookup: {
                let: { userObjId: { $toObjectId: "$ownerId" } },
                from: "users",
                pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$userObjId"] } } }],
                as: "userData",
            },
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { $toString: "$_id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$collectionId", "$$collectionId"] },
                                    { $eq: ["$liked", true] },
                                ],
                            },
                        },
                    },
                ],
                as: "collectionLikes",
            },
        },
        {
            $project: {
                _id: 1,
                title: 1,
                image: 1,
                totalLikes: { $size: "$collectionLikes" },
                isLiked: "$isLiked",
                nftCount: { $size: "$collectionData" },
                createdAt: 1,
                updatedAt: 1,
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    //email: { $arrayElemAt: ["$userData.email", 0] }
                },
            },
        },
        {
            $match: {
                $or: [{ title: { $regex: search, $options: "i" } }],
            },
        },
    ];
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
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
exports.getMyCollectionListPipeline = getMyCollectionListPipeline;
const getMyCollectionListPipelineY = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.reqUid) {
        pipeline = [...pipeline, { $match: { reqUid: filter.reqUid } }];
    }
    if (filter.creatorUid) {
        pipeline = [...pipeline, { $match: { creatorUid: filter.creatorUid } }];
    }
    if (filter.type) {
        pipeline = [...pipeline, { $match: { type: filter.type } }];
    }
    if (filter.orderId) {
        pipeline = [...pipeline, { $match: { orderId: filter.orderId } }];
    }
    if (filter.status) {
        pipeline = [...pipeline, { $match: { status: filter.status } }];
    }
    if (filter.notId) {
        pipeline = [...pipeline, { $match: { creatorId: { $ne: filter.notId } } }];
    }
    pipeline = [
        ...pipeline,
        {
            $project: {
                _id: 1,
                amount: 1,
                orderId: 1,
                address: 1,
                creatorUid: 1,
                creatorId: 1,
                creatorUsername: 1,
                reqUsername: 1,
                reqId: 1,
                reqUid: 1,
                startTime: 1,
                metaData: 1,
                appeal: 1,
                collectionChannel: 1,
                type: 1,
                endTime: 1,
                status: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        },
        {
            $match: {
                $or: [{ type: { $regex: search, $options: "i" } }],
            },
        },
    ];
    pipeline = [...pipeline, { $sort: { updatedAt: Number(-1) } }];
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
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
exports.getMyCollectionListPipelineY = getMyCollectionListPipelineY;
const getMyCollectionListPipeline1 = (query) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let pipeline = [];
    pipeline = [
        ...pipeline,
        {
            $match: { $expr: { $eq: ["$_id", { $toObjectId: query.collectionId }] } },
        },
    ];
    if (query.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { $toString: "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$collectionId", "$$collectionId"] },
                                        { $eq: ["$liked", true] },
                                        {
                                            $eq: ["$userId", query.authUserId],
                                        },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isLiked",
                },
            },
            {
                $addFields: {
                    isLiked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isLiked" }, 0] },
                            then: true,
                            else: false,
                        },
                    },
                },
            },
        ];
    }
    pipeline = [
        ...pipeline,
        { $match: { status: "ACTIVE" } },
        {
            $lookup: {
                let: { userObjId: { $toObjectId: "$ownerId" } },
                from: "users",
                pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$userObjId"] } } }],
                as: "userData",
            },
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { $toString: "$_id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$collectionId", "$$collectionId"] },
                                    { $eq: ["$liked", true] },
                                ],
                            },
                        },
                    },
                ],
                as: "collectionLikes",
            },
        },
        {
            $project: {
                _id: 1,
                title: 1,
                image: 1,
                totalLikes: { $size: "$collectionLikes" },
                isLiked: "$isLiked",
                nftCount: { $size: "$collectionData" },
                createdAt: 1,
                updatedAt: 1,
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                },
            },
        },
    ];
    return pipeline;
};
exports.getMyCollectionListPipeline1 = getMyCollectionListPipeline1;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5zZXJ2aWNlLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsic2VydmljZS9jb2xsZWN0aW9uLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsNkNBQWlEO0FBQ2pELHFFQUFrRDtBQUUzQyxNQUFNLGlCQUFpQixHQUFHLENBQU8sVUFBZSxFQUFFLEVBQUU7SUFDekQsT0FBTyxJQUFJLE9BQU8sQ0FBQyxDQUFPLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtRQUMzQyxJQUFJO1lBQ0YsTUFBTSxnQkFBZ0IsR0FBRyxJQUFJLG9CQUFlLENBQUMsVUFBVSxDQUFDLENBQUM7WUFDekQsTUFBTSxlQUFlLEdBQUcsTUFBTSxPQUFPLENBQUMsT0FBTyxDQUFDLGdCQUFnQixDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7WUFDdkUsT0FBTyxDQUFDLGVBQWUsQ0FBQyxDQUFDO1NBQzFCO1FBQUMsT0FBTyxHQUFHLEVBQUU7WUFDWixNQUFNLENBQUMsR0FBRyxDQUFDLENBQUM7U0FDYjtJQUNILENBQUMsQ0FBQSxDQUFDLENBQUM7QUFDTCxDQUFDLENBQUEsQ0FBQztBQVZXLFFBQUEsaUJBQWlCLHFCQVU1QjtBQUVLLE1BQU0sNEJBQTRCLEdBQUcsQ0FDMUMsTUFBVyxFQUNYLFdBQWdCLEVBQ2hCLEtBQWMsRUFDZCxFQUFFO0lBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLGtDQUFrQyxDQUFDLENBQUM7SUFDM0QsSUFBSSxNQUFNLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQztJQUMzQixJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRTtRQUNsQixNQUFNLEdBQUcsRUFBRSxDQUFDO0tBQ2I7SUFDRCxJQUFJLFFBQVEsR0FBRyxFQUFFLENBQUM7SUFDbEIsSUFBSSxNQUFNLENBQUMsT0FBTyxFQUFFO1FBQ2xCLFFBQVEsR0FBRztZQUNULEdBQUcsUUFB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