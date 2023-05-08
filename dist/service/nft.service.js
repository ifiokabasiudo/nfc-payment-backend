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
exports.getBidHistoryPipeline = exports.getPipelineForPurchaseHistory = exports.getSellerOtherArtworkPipeline = exports.getAuctionPipeline = exports.getArtWorkDetailsPipeline = exports.getTrendingArtWorkPipeline = exports.getAllArtWorkPipeline = exports.browseByBookmarkPipeline = exports.browseByCollectionPipeline = exports.uploadToIPFSService = exports.getMyAllArtCreationsPipeline = exports.addArtWorkFunction = exports.addNFTService = exports.addToHistory = void 0;
const logger_1 = require("../config/logger");
const nft_1 = __importDefault(require("../model/nft"));
const nftHistory_1 = __importDefault(require("../model/nftHistory"));
const auction_1 = __importDefault(require("../model/auction"));
const mongoose_1 = __importDefault(require("mongoose"));
const fs_1 = __importDefault(require("fs"));
const node_fetch_1 = __importDefault(require("node-fetch"));
const ethers_1 = require("ethers");
const environments_1 = require("../constant/environments");
const ipfs_1 = __importDefault(require("../constant/ipfs"));
const addToHistory = (history) => __awaiter(void 0, void 0, void 0, function* () {
    return new Promise((resolve, reject) => {
        try {
            const ownerAdded = new nftHistory_1.default(history);
            const addedOwner = Promise.resolve(ownerAdded.save());
            resolve(addedOwner);
        }
        catch (err) {
            reject(err);
        }
    });
});
exports.addToHistory = addToHistory;
// const ipfsClient = async () => {
//     const ipfs = await create({
//         host: "ipfs.infura.io",
//         port: 5001,
//         protocol: "https",
//     });
//     return ipfs;
// };
const addNFTService = (nft, metaData, auction) => __awaiter(void 0, void 0, void 0, function* () {
    let tokenId = 0;
    if (nft.mintNft === 0) {
        // ! ETH CODE
        tokenId = ethers_1.BigNumber.from(nft.mintResponse.events[0].args[2]).toNumber();
    }
    if (nft.mintNft === 1) {
        // ! Polygon code
        tokenId = ethers_1.BigNumber.from(nft.mintResponse.events[0].args[2]).toNumber();
    }
    nft = Object.assign(Object.assign({}, nft), { nftTokenId: tokenId });
    // http://ipfs.io/ipfs/
    const result = yield (yield (0, node_fetch_1.default)("http://ipfs.io/ipfs/" + metaData)).json();
    //console.log(result);
    let properties = [];
    if (result.attributes) {
        result.attributes.map((data) => {
            properties.push({
                key: data.trait_type,
                value: data.value
            });
        });
    }
    const realSult = {
        title: result.name,
        description: result.description,
        nftCategory: result.nftCategory,
        file: result.image,
        properties: properties
    };
    //console.log(realSult);
    realSult.nftCategory = nft.nftCategory;
    yield (0, exports.addArtWorkFunction)(nft, realSult, auction);
    return;
});
exports.addNFTService = addNFTService;
const addArtWorkFunction = (nft, metaData, auction) => {
    if (nft.formOfSale === "AUCTION") {
        auction = Object.assign({}, auction);
    }
    nft = Object.assign(Object.assign({}, nft), metaData);
    return new Promise((resolve, reject) => {
        try {
            const artWorkCreate = new nft_1.default(nft);
            if (nft.formOfSale === "AUCTION") {
                auction = Object.assign(Object.assign({}, auction), { nftId: artWorkCreate.id });
                const auctionCreate = new auction_1.default(auction);
                artWorkCreate.auctionId = auctionCreate.id;
                Promise.resolve(auctionCreate.save());
            }
            const addedArtWork = Promise.resolve(artWorkCreate.save()).then((res) => {
                Promise.resolve((0, exports.addToHistory)({
                    userId: res.creatorId,
                    nftId: res.id,
                    typeOfEvent: nft.formOfSale === "AUCTION" ? "PUT_ON_AUCTION" : nft.formOfSale === "FIXEDPRICE" ? "PUT_ON_FIXEDSALE" : "MINTED",
                    meta: {},
                    timestamp: new Date()
                }));
            });
            // ipfs.io/ipfs/QmbSWW46MajGJBPRuXYutGATSnXZvY6MvUvvVLeg1SCQMu
            resolve(addedArtWork);
        }
        catch (err) {
            reject(err);
        }
    });
};
exports.addArtWorkFunction = addArtWorkFunction;
const getMyAllArtCreationsPipeline = (filter, extraParams, count, created) => {
    logger_1.logger.log(logger_1.level.info, `>> getMyAllArtCreationsPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.userId) {
        pipeline = [
            ...pipeline,
            created ?
                {
                    $match: {
                        $and: [
                            { creatorId: { $eq: filter.userId } },
                        ],
                    },
                }
                : {
                    $match: {
                        $and: [
                            { ownerId: { $eq: filter.userId } },
                        ],
                    },
                },
            {
                $lookup: {
                    from: "nftlikes",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$liked", true] },
                                        { $eq: ["$userId", filter.userId] },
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
        ...commonArtworkPipeline,
        { $match: { status: "ACTIVE" } },
        {
            $project: {
                title: 1,
                isLiked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: 1,
                file: 1,
                nftTokenId: 1,
                fixedPrice: { $toDouble: "$fixedPrice" },
                description: 1,
                royalty: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: 1,
                saleQuantity: 1,
                contractAddress: 1,
                mintNft: 1,
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$creatorAddress",
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
        {
            $match: {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { coinName: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (filter.formOfSale) {
        pipeline = [...pipeline, { $match: { formOfSale: filter.formOfSale } }];
    }
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        if (created) {
            pipeline = [...pipeline, { $sort: { createdAt: Number(filter.orderBy) } }];
        }
        else {
            pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
        }
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "PRICE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [
            ...pipeline,
            {
                $sort: {
                    fixedPrice: Number(filter.orderBy),
                    //auctionStartPrice: Number(filter.orderBy),
                },
            },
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
exports.getMyAllArtCreationsPipeline = getMyAllArtCreationsPipeline;
const commonArtworkPipeline = [
    {
        $match: {
            $or: [
                { contractType: "ERC721" },
                {
                    $and: [{ contractType: "ERC1155" }, { saleQuantity: { $gt: 0 } }],
                },
            ],
        },
    },
    {
        $lookup: {
            let: { "userObjId": { "$toObjectId": "$creatorId" } },
            from: "users",
            pipeline: [
                { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
            ],
            as: "userData"
        }
    },
    {
        $lookup: {
            let: { "userObjId": { "$toObjectId": "$ownerId" } },
            from: "users",
            pipeline: [
                { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
            ],
            as: "currentOwnerData"
        }
    },
    {
        $lookup: {
            let: { "userObjId": { "$toObjectId": "$auctionId" } },
            from: "auctions",
            pipeline: [
                { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
            ],
            as: "auction"
        }
    },
    {
        $lookup: {
            let: { "userObjId": "$auctionId" },
            from: "bids",
            pipeline: [
                { $match: { "$expr": { "$eq": ["$auctionId", "$$userObjId"] } } }
            ],
            as: "bids"
        }
    },
    {
        $lookup: {
            from: "nftlikes",
            let: { "nftId": { "$toString": "$_id" } },
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $and: [
                                { $eq: ["$nftId", "$$nftId"] },
                                { $eq: ["$liked", true] },
                            ],
                        },
                    },
                },
            ],
            as: "nftLikes",
        },
    },
    {
        $lookup: {
            from: "categories",
            let: { categoryId: "$nftCategory" },
            pipeline: [
                { $match: { $expr: { $in: ["$$categoryId", "$category.id"] } } },
                { $unwind: "$category" },
                { $match: { $expr: { $eq: ["$category.id", "$$categoryId"] } } },
            ],
            as: "categoryData",
        },
    },
    { $unwind: "$categoryData" },
    {
        $lookup: {
            from: "coins",
            let: { coinId: "$saleCoin" },
            pipeline: [
                { $match: { $expr: { $in: ["$$coinId", "$coins.id"] } } },
                { $unwind: "$coins" },
                { $match: { $expr: { $eq: ["$coins.id", "$$coinId"] } } },
            ],
            as: "coinData",
        },
    },
];
const uploadToIPFSService = (nftDetails, files) => __awaiter(void 0, void 0, void 0, function* () {
    let ipfs = yield (0, ipfs_1.default)();
    const res = yield Promise.all(files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
        const data = fs_1.default.readFileSync(file.path);
        let options = {
            warpWithDirectory: false,
            progress: (prog) => true,
        };
        let result = yield ipfs.add(data, options);
        if (!(environments_1.environments.DEV == environments_1.NODE_ENV)) {
            ipfs.pin.add(result.path).then((res) => {
                console.log(res);
            });
        }
        const metaData = Object.assign(Object.assign({}, nftDetails), { image: "http://ipfs.io/ipfs/" + result.path });
        let metaResult = yield ipfs.add(JSON.stringify(metaData), options);
        console.log(metaResult.path);
        if (!(environments_1.environments.DEV == environments_1.NODE_ENV)) {
            ipfs.pin.add(metaResult.path).then((res) => {
                console.log(res);
            });
        }
        //ipfs.io/ipfs/QmYp24NxCCoBybmyJbD4WF3Xcs3awf6dzcHhUfZunivyCJ
        //console.log(result.path);
        return metaResult.path;
    })));
    files.map((file) => {
        fs_1.default.unlink(file.path, () => {
            console.log("successfully Deleted");
        });
    });
    return res[0];
});
exports.uploadToIPFSService = uploadToIPFSService;
const browseByCollectionPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> browseByCollectionPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { _id: new mongoose_1.default.Types.ObjectId(filter._id) } },
        { $match: { status: "ACTIVE" } },
        { $unwind: "$collectionData" },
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
                from: "nftlikes",
                let: { "nftId": { "$toString": "$nftData._id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$nftId", "$$nftId"] },
                                    { $eq: ["$liked", true] },
                                    { $eq: ["$userId", filter.userId] },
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
        {
            $match: {
                $or: [
                    { "nftData.contractType": "ERC721" },
                    {
                        $and: [{ "nftData.contractType": "ERC1155" }, { "nftData.saleQuantity": { $gt: 0 } }],
                    },
                ],
            },
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "currentOwnerData"
            }
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.creatorId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.auctionId" } },
                from: "auctions",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "auction"
            }
        },
        {
            $lookup: {
                from: "nftlikes",
                let: { "nftId": { "$toString": "$nftData._id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$nftId", "$$nftId"] },
                                    { $eq: ["$liked", true] },
                                ],
                            },
                        },
                    },
                ],
                as: "nftLikes",
            },
        },
        {
            $lookup: {
                from: "categories",
                let: { categoryId: "$nftData.nftCategory" },
                pipeline: [
                    { $match: { $expr: { $in: ["$$categoryId", "$category.id"] } } },
                    { $unwind: "$category" },
                    { $match: { $expr: { $eq: ["$category.id", "$$categoryId"] } } },
                ],
                as: "categoryData",
            },
        },
        { $unwind: "$categoryData" },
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
            $project: {
                title: "$nftData.title",
                isLiked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: "$nftData.formOfSale",
                file: "$nftData.file",
                nftTokenId: "$nftData.nftTokenId",
                fixedPrice: { $toDouble: "$nftData.fixedPrice" },
                description: "$nftData.description",
                royalty: "$nftData.royalty",
                _id: "$nftData._id",
                createdAt: "$nftData.createdAt",
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: "$nftData.contractType",
                saleQuantity: "$nftData.saleQuantity",
                contractAddress: "$nftData.contractAddress",
                mintNft: "$nftData.mintNft",
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$nftData.creatorAddress"
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$nftData.ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$nftData.creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$nftData.ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
        {
            $match: {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { coinName: { $regex: search, $options: "i" } },
                ],
            },
        },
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
exports.browseByCollectionPipeline = browseByCollectionPipeline;
const browseByBookmarkPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> browseByCollectionPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { userId: filter.userId } },
        { $match: { bookmarked: true } },
        {
            $lookup: {
                let: { "nftObjId": { "$toObjectId": "$nftId" } },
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
                from: "nftlikes",
                let: { "nftId": { "$toString": "$nftData._id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$nftId", "$$nftId"] },
                                    { $eq: ["$liked", true] },
                                    { $eq: ["$userId", filter.userId] },
                                ],
                            },
                        },
                    },
                ],
                as: "isLiked",
            },
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.auctionId" } },
                from: "auctions",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "auction"
            }
        },
        {
            $lookup: {
                let: { "userObjId": "$nftData.auctionId" },
                from: "bids",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$auctionId", "$$userObjId"] } } }
                ],
                as: "bids"
            }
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
        {
            $match: {
                $or: [
                    { "nftData.contractType": "ERC721" },
                    {
                        $and: [{ "nftData.contractType": "ERC1155" }, { "nftData.saleQuantity": { $gt: 0 } }],
                    },
                ],
            },
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.ownerId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "currentOwnerData"
            }
        },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$nftData.creatorId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "userData"
            }
        },
        {
            $lookup: {
                from: "nftlikes",
                let: { "nftId": { "$toString": "$nftData._id" } },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$nftId", "$$nftId"] },
                                    { $eq: ["$liked", true] },
                                ],
                            },
                        },
                    },
                ],
                as: "nftLikes",
            },
        },
        {
            $lookup: {
                from: "categories",
                let: { categoryId: "$nftData.nftCategory" },
                pipeline: [
                    { $match: { $expr: { $in: ["$$categoryId", "$category.id"] } } },
                    { $unwind: "$category" },
                    { $match: { $expr: { $eq: ["$category.id", "$$categoryId"] } } },
                ],
                as: "categoryData",
            },
        },
        { $unwind: "$categoryData" },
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
            $project: {
                title: "$nftData.title",
                isLiked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: "$nftData.formOfSale",
                file: "$nftData.file",
                nftTokenId: "$nftData.nftTokenId",
                fixedPrice: { $toDouble: "$nftData.fixedPrice" },
                description: "$nftData.description",
                royalty: "$nftData.royalty",
                _id: "$nftData._id",
                createdAt: "$nftData.createdAt",
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: "$nftData.contractType",
                saleQuantity: "$nftData.saleQuantity",
                contractAddress: "$nftData.contractAddress",
                mintNft: "$nftData.mintNft",
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$nftData.creatorAddress"
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$nftData.ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$nftData.creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$nftData.ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
        {
            $match: {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { coinName: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (filter.formOfSale === "AUCTION" || filter.formOfSale === "FIXEDPRICE" || filter.formOfSale === "NOT_FOR_SALE") {
        pipeline = [
            ...pipeline,
            { $match: { formOfSale: filter.formOfSale } },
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
exports.browseByBookmarkPipeline = browseByBookmarkPipeline;
const getAllArtWorkPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getAllArtWorkPipeline()`);
    let search = filter.search;
    if (!filter.search) {
        search = "";
    }
    let pipeline = [];
    if (filter.sortBy === "deadline") {
        pipeline = [
            ...pipeline,
            { $match: { formOfSale: "AUCTION" } },
        ];
    }
    if (filter.sortBy === "POPULARITY") {
        pipeline = [
            ...pipeline,
            { $match: { formOfSale: "FIXEDPRICE" } },
        ];
    }
    if (filter.sortBy === "DATE" || filter.sortBy === "PRICE") {
        pipeline = [...pipeline, {
                $match: {
                    $or: [
                        { formOfSale: "FIXEDPRICE" },
                        { formOfSale: "AUCTION" }
                    ]
                }
            }];
    }
    if (filter.formOfSale) {
        console.log(filter.formOfSale);
        pipeline = [...pipeline, { $match: { formOfSale: filter.formOfSale } }];
    }
    if (filter.auth) {
        //console.log("Sasdas")
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "nftlikes",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$liked", true] },
                                        { $eq: ["$userId", filter.userId] },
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
            {
                $lookup: {
                    from: "nftbookmarks",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$bookmarked", true] },
                                        { $eq: ["$userId", filter.userId] },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isBookmarked",
                },
            },
            {
                $addFields: {
                    isBookmarked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isBookmarked" }, 0] },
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
        ...commonArtworkPipeline,
        {
            $project: {
                title: 1,
                isLiked: 1,
                isBookmarked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: 1,
                file: 1,
                nftTokenId: 1,
                fixedPrice: { $toDouble: "$fixedPrice" },
                description: 1,
                royalty: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: 1,
                saleQuantity: 1,
                contractAddress: 1,
                mintNft: 1,
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$creatorAddress",
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$ownerAddress",
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
        {
            $match: {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { coinName: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (filter.nftCategory) {
        console.log(filter.nftCategory);
        pipeline = [
            ...pipeline,
            { $match: { categoryId: Number(filter.nftCategory) } },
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
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "PRICE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [
            ...pipeline,
            {
                $sort: {
                    fixedPrice: Number(filter.orderBy),
                    auctionStartPrice: Number(filter.orderBy),
                },
            },
        ];
    }
    // ? Show artwork whose auction is about to end which is in 12 hours
    // ? and it will not show artworks whose end time is passed
    if (filter.sortBy === "deadline") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { difference: Number(filter.orderBy) } }];
    }
    // ? Show most liked artwork in ascending and descending order
    if (filter.sortBy === "POPULARITY") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { totalLikes: Number(filter.orderBy) } }];
    }
    if (!filter.sortBy) {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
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
exports.getAllArtWorkPipeline = getAllArtWorkPipeline;
const getTrendingArtWorkPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getAllArtWorkPipeline()`);
    let pipeline = [];
    if (filter.formOfSale) {
        console.log(filter.formOfSale);
        pipeline = [...pipeline, { $match: { formOfSale: filter.formOfSale } }];
    }
    if (filter.userId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "nftlikes",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$liked", true] },
                                        { $eq: ["$userId", filter.userId] },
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
            {
                $lookup: {
                    from: "nftbookmarks",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$bookmarked", true] },
                                        { $eq: ["$userId", filter.userId] },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isBookmarked",
                },
            },
            {
                $addFields: {
                    isBookmarked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isBookmarked" }, 0] },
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
        ...commonArtworkPipeline,
        {
            $project: {
                title: 1,
                isLiked: 1,
                isBookmarked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: 1,
                file: 1,
                nftTokenId: 1,
                fixedPrice: { $toDouble: "$fixedPrice" },
                description: 1,
                royalty: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: 1,
                saleQuantity: 1,
                contractAddress: 1,
                mintNft: 1,
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$creatorAddress",
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
    ];
    pipeline = [
        ...pipeline,
        { $match: { totalLikes: { $ne: 0 } } },
    ];
    pipeline = [...pipeline, { $sort: { totalLikes: Number(-1) } }];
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
exports.getTrendingArtWorkPipeline = getTrendingArtWorkPipeline;
const getArtWorkDetailsPipeline = (filter) => {
    logger_1.logger.log(logger_1.level.info, `>> getArtWorkDetailsPipeline()`);
    let pipeline = [];
    if (filter.userId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "nftlikes",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$liked", true] },
                                        { $eq: ["$userId", filter.userId] },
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
            {
                $lookup: {
                    from: "nftbookmarks",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$bookmarked", true] },
                                        { $eq: ["$userId", filter.userId] },
                                    ],
                                },
                            },
                        },
                    ],
                    as: "isBookmarked",
                },
            },
            {
                $addFields: {
                    isBookmarked: {
                        $cond: {
                            if: { $gt: [{ $size: "$isBookmarked" }, 0] },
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
        { $match: { _id: new mongoose_1.default.Types.ObjectId(filter._id) } },
        ...commonArtworkPipeline,
        {
            $project: {
                title: 1,
                isLiked: 1,
                isBookmarked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: 1,
                file: 1,
                properties: 1,
                nftTokenId: 1,
                fixedPrice: { $toDouble: "$fixedPrice" },
                description: 1,
                royalty: 1,
                metadataUrl: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: 1,
                saleQuantity: 1,
                contractAddress: 1,
                mintNft: 1,
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    // auctionId: { $arrayElemAt: ["$auction._id", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$creatorAddress",
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
    ];
    return pipeline;
};
exports.getArtWorkDetailsPipeline = getArtWorkDetailsPipeline;
const getAuctionPipeline = (filter) => {
    logger_1.logger.log(logger_1.level.info, `>> getArtWorkDetailsPipeline()`);
    let pipeline = [];
    if (filter.userId) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "nftlikes",
                    let: { "nftId": { "$toString": "$_id" } },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$nftId", "$$nftId"] },
                                        { $eq: ["$liked", true] },
                                        { $eq: ["$userId", filter.userId] },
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
        { $match: { _id: new mongoose_1.default.Types.ObjectId(filter._id) } },
        ...commonArtworkPipeline,
        {
            $project: {
                title: 1,
                isLiked: 1,
                totalLikes: { $size: "$nftLikes" },
                formOfSale: 1,
                file: 1,
                nftTokenId: 1,
                fixedPrice: { $toDouble: "$fixedPrice" },
                description: 1,
                royalty: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                categoryId: "$categoryData.category.id",
                categoryName: "$categoryData.category.categoryName",
                coinId: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coinName: { $arrayElemAt: ["$coinData.coins.coinName", 0] },
                contractType: 1,
                saleQuantity: 1,
                contractAddress: 1,
                mintNft: 1,
                currentAuction: {
                    auctionEndHours: { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                    auctionStartPrice: { $arrayElemAt: ["$auction.auctionStartPrice", 0] },
                    auctionEnded: { $arrayElemAt: ["$auction.auctionEnded", 0] },
                    ownerId: { $arrayElemAt: ["$auction.ownerId", 0] },
                    nftId: { $arrayElemAt: ["$auction.nftId", 0] },
                    auctionHighestBid: { $max: "$bids.bidAmount" },
                    difference: {
                        $subtract: [
                            {
                                $divide: [
                                    {
                                        $ifNull: [
                                            { $arrayElemAt: ["$auction.auctionEndHours", 0] },
                                            5
                                        ],
                                    },
                                    60 * 1000 * 60,
                                ],
                            },
                            {
                                $divide: [
                                    { $subtract: [new Date(), { $arrayElemAt: ["$auction.createdAt", 0] }] },
                                    60 * 1000 * 60,
                                ],
                            },
                        ],
                    },
                },
                creator: {
                    userId: { $arrayElemAt: ["$userData._id", 0] },
                    fullName: { $arrayElemAt: ["$userData.fullName", 0] },
                    username: { $arrayElemAt: ["$userData.username", 0] },
                    avatar: { $arrayElemAt: ["$userData.avatar", 0] },
                    bio: { $arrayElemAt: ["$userData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$userData.coverImage", 0] },
                    creatorAddress: "$creatorAddress",
                },
                currentOwner: {
                    userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                    fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                    username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                    avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                    bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                    coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
                    ownerAddress: "$ownerAddress"
                },
                isCreator: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$creatorId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
                isOwner: {
                    $cond: {
                        if: {
                            $and: [{ $eq: ["$ownerId", filter.userId] }],
                        },
                        then: true,
                        else: false,
                    },
                },
            },
        },
    ];
    return pipeline;
};
exports.getAuctionPipeline = getAuctionPipeline;
const getSellerOtherArtworkPipeline = (art_work_id, seller_id, maxCount) => {
    let pipeline = [
        {
            $match: {
                $and: [
                    { ownerId: { $eq: seller_id } },
                    { _id: { $ne: new mongoose_1.default.Types.ObjectId(art_work_id) } }
                ]
            }
        },
        {
            $limit: maxCount
        },
        {
            $project: {
                _id: 1,
                title: 1,
                file: 1,
                nftTokenId: 1
            }
        }
    ];
    return pipeline;
};
exports.getSellerOtherArtworkPipeline = getSellerOtherArtworkPipeline;
const getPipelineForPurchaseHistory = (art_work_id) => {
    let pipeline = [];
    pipeline = [
        { $match: { art_work_id } },
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "user_id",
                as: "userData",
            },
        },
        {
            $lookup: {
                from: "coins",
                let: { coin_id: "$coin" },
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
                owner_history_id: 1,
                owner_history_1155_id: 1,
                coin: 1,
                price: 1,
                user_id: 1,
                art_work_id: 1,
                updatedAt: 1,
                parent_art_work_id: 1,
                quantity: 1,
                transactionHash: 1,
                nickname: { $arrayElemAt: ["$userData.nickname", 0] },
                email: { $arrayElemAt: ["$userData.email", 0] },
                about_me: { $arrayElemAt: ["$userData.about_me", 0] },
                user_profile: { $arrayElemAt: ["$userData.profile_image", 0] },
                user_cover: { $arrayElemAt: ["$userData.cover_image", 0] },
                coin_id: { $arrayElemAt: ["$coinData.coins.id", 0] },
                coin_name: { $arrayElemAt: ["$coinData.coins.coin_name", 0] },
                mint_nft: 1,
            },
        },
    ];
    return pipeline;
};
exports.getPipelineForPurchaseHistory = getPipelineForPurchaseHistory;
const getBidHistoryPipeline = (filter, extraParams, count) => {
    logger_1.logger.log(logger_1.level.info, `>> getAllArtWorkPipeline()`);
    let pipeline = [];
    pipeline = [
        { $match: { nftId: filter.nftId, auctionId: filter.auctionId } },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$bidderId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "bidderX"
            }
        },
        {
            $project: {
                id: "$_id",
                _id: 0,
                nftId: 1,
                bidder: {
                    userId: { $arrayElemAt: ["$bidderX._id", 0] },
                    fullName: { $arrayElemAt: ["$bidderX.fullName", 0] },
                    username: { $arrayElemAt: ["$bidderX.username", 0] },
                    avatar: { $arrayElemAt: ["$bidderX.avatar", 0] },
                    bio: { $arrayElemAt: ["$bidderX.bio", 0] },
                    coverImage: { $arrayElemAt: ["$bidderX.coverImage", 0] },
                },
                transactionHash: 1,
                bidAmount: 1,
                status: 1,
                createdAt: 1, updatedAt: 1,
            }
        }
    ];
    pipeline = [...pipeline, { $sort: { createdAt: Number(-1) } }];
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
exports.getBidHistoryPipeline = getBidHistoryPipeline;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0LnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJzZXJ2aWNlL25mdC5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDZDQUFpRDtBQUNqRCx1REFBbUQ7QUFDbkQscUVBQW1FO0FBQ25FLCtEQUEyQztBQUMzQyx3REFBZ0M7QUFDaEMsNENBQW9CO0FBQ3BCLDREQUErQjtBQUMvQixtQ0FBa0M7QUFDbEMsMkRBQWlFO0FBQ2pFLDREQUF5QztBQUdsQyxNQUFNLFlBQVksR0FBRyxDQUFPLE9BQW9CLEVBQUUsRUFBRTtJQUN2RCxPQUFPLElBQUksT0FBTyxDQUFDLENBQUMsT0FBTyxFQUFFLE1BQU0sRUFBRSxFQUFFO1FBQ25DLElBQUk7WUFDQSxNQUFNLFVBQVUsR0FBRyxJQUFJLG9CQUFlLENBQUMsT0FBTyxDQUFDLENBQUM7WUFDaEQsTUFBTSxVQUFVLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxVQUFVLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztZQUN0RCxPQUFPLENBQUMsVUFBVSxDQUFDLENBQUM7U0FDdkI7UUFBQyxPQUFPLEdBQUcsRUFBRTtZQUNWLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQztTQUNmO0lBQ0wsQ0FBQyxDQUFDLENBQUM7QUFDUCxDQUFDLENBQUEsQ0FBQztBQVZXLFFBQUEsWUFBWSxnQkFVdkI7QUFFRixtQ0FBbUM7QUFDbkMsa0NBQWtDO0FBQ2xDLGtDQUFrQztBQUNsQyxzQkFBc0I7QUFDdEIsNkJBQTZCO0FBQzdCLFVBQVU7QUFDVixtQkFBbUI7QUFDbkIsS0FBSztBQUlFLE1BQU0sYUFBYSxHQUFHLENBQU8sR0FBUSxFQUFFLFFBQWdCLEVBQUUsT0FBWSxFQUFFLEVBQUU7SUFFNUUsSUFBSSxPQUFPLEdBQUcsQ0FBQyxDQUFDO0lBRWhCLElBQUksR0FBRyxDQUFDLE9BQU8sS0FBSyxDQUFDLEVBQUU7UUFDbkIsYUFBYTtRQUNiLE9BQU8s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