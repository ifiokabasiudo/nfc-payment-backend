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
            { $match: { ownerId: filter.ownerId, status: "ACTIVE" }, },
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
                    let: { collectionId: { "$toString": "$_id" } },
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
                let: { "userObjId": { "$toObjectId": "$ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                let: { "nftObjId": { "$toObjectId": "$collectionData.nftId" } },
                from: "nfts",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$nftObjId"] } } }
                ],
                as: "nftData"
            }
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
                let: { collectionId: { "$toString": "$_id" } },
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
                createdAt: 1, updatedAt: 1,
                totalLikes: { $size: "$collectionLikes" },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    //email: { $arrayElemAt: ["$userData.email", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                }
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
        pipeline = [
            ...pipeline,
            { $sort: { totalLikes: Number(filter.orderBy) } },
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
exports.getMyCollectionListPipelineX = getMyCollectionListPipelineX;
const getMyCollectionListPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.ownerId) {
        pipeline = [
            ...pipeline,
            { $match: { ownerId: filter.ownerId } },
        ];
    }
    if (filter._id) {
        pipeline = [
            ...pipeline,
            { $match: { _id: filter._id } },
        ];
    }
    if (filter.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { "$toString": "$_id" } },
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
                let: { "userObjId": { "$toObjectId": "$ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { "$toString": "$_id" } },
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
                createdAt: 1, updatedAt: 1,
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    //email: { $arrayElemAt: ["$userData.email", 0] }
                }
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
        pipeline = [
            ...pipeline,
            { $sort: { totalLikes: Number(filter.orderBy) } },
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
exports.getMyCollectionListPipeline = getMyCollectionListPipeline;
const getMyCollectionListPipelineY = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.ownerId) {
        pipeline = [
            ...pipeline,
            { $match: { ownerId: filter.ownerId } },
        ];
    }
    if (filter._id) {
        pipeline = [
            ...pipeline,
            { $match: { _id: filter._id } },
        ];
    }
    if (filter.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { "$toString": "$_id" } },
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
                let: { "userObjId": { "$toObjectId": "$ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { "$toString": "$_id" } },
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
                createdAt: 1, updatedAt: 1,
                // creator: {
                //   userId: { $arrayElemAt: ["$userData._id", 0] },
                //   fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                //   username: { $arrayElemAt: ["$userData.username", 0] },
                //   avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                //   bio: { $arrayElemAt: ["$userData.bio", 0] },
                //   coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                //   //email: { $arrayElemAt: ["$userData.email", 0] }
                // }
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
        pipeline = [
            ...pipeline,
            { $sort: { totalLikes: Number(filter.orderBy) } },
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
exports.getMyCollectionListPipelineY = getMyCollectionListPipelineY;
const getMyCollectionListPipeline1 = (query) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollectionListPipeline()`);
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { $expr: { $eq: ['$_id', { $toObjectId: query.collectionId }] } } }
    ];
    if (query.authUserId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collectionlikes",
                    let: { collectionId: { "$toString": "$_id" } },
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
                let: { "userObjId": { "$toObjectId": "$ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                from: "collectionlikes",
                let: { collectionId: { "$toString": "$_id" } },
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
                createdAt: 1, updatedAt: 1,
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                }
            },
        }
    ];
    return pipeline;
};
exports.getMyCollectionListPipeline1 = getMyCollectionListPipeline1;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia3ljLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJzZXJ2aWNlL2t5Yy5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDZDQUFpRDtBQUNqRCxxRUFBa0Q7QUFFM0MsTUFBTSxpQkFBaUIsR0FBRyxDQUFPLFVBQWUsRUFBRSxFQUFFO0lBQ3pELE9BQU8sSUFBSSxPQUFPLENBQUMsQ0FBTyxPQUFPLEVBQUUsTUFBTSxFQUFFLEVBQUU7UUFDM0MsSUFBSTtZQUNGLE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxvQkFBZSxDQUFDLFVBQVUsQ0FBQyxDQUFDO1lBQ3pELE1BQU0sZUFBZSxHQUFHLE1BQU0sT0FBTyxDQUFDLE9BQU8sQ0FBQyxnQkFBZ0IsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQ3ZFLE9BQU8sQ0FBQyxlQUFlLENBQUMsQ0FBQztTQUMxQjtRQUFDLE9BQU8sR0FBRyxFQUFFO1lBQ1osTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1NBQ2I7SUFDSCxDQUFDLENBQUEsQ0FBQyxDQUFDO0FBQ0wsQ0FBQyxDQUFBLENBQUM7QUFWVyxRQUFBLGlCQUFpQixxQkFVNUI7QUFFSyxNQUFNLDRCQUE0QixHQUFHLENBQzFDLE1BQVcsRUFDWCxXQUFnQixFQUNoQixLQUFjLEVBQ2QsRUFBRTtJQUNGLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxrQ0FBa0MsQ0FBQyxDQUFDO0lBQzNELElBQUksTUFBTSxHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUM7SUFDM0IsSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEVBQUU7UUFDbEIsTUFBTSxHQUFHLEVBQUUsQ0FBQztLQUNiO0lBQ0QsSUFBSSxRQUFRLEdBQUcsRUFBRSxDQUFDO0lBQ2xCLElBQUksTUFBTSxDQUFDLE9BQU8sRUFBRTtRQUNsQixRQUFRLEdBQUc7WUFDVCxHQUFHLFFBQVE7WUFDWCxFQUFFLE1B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