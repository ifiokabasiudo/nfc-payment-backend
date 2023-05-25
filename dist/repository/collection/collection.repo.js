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
exports.getUserCollection = exports.removeNFT = exports.addNFT = exports.likeCollection = exports.deleteCollection = exports.editCollection = exports.getCollectionDetails = exports.getAllUsersCollection = exports.getMyCollection1 = exports.uploadProfilePromise = exports.createCollection = void 0;
const logger_1 = require("../../config/logger");
const nft_1 = __importDefault(require("../../model/nft"));
const tx_1 = __importDefault(require("../../model/tx"));
const collection_1 = __importDefault(require("../../model/collection"));
const user_1 = __importDefault(require("../../model/user"));
const withdraw_1 = __importDefault(require("../../model/withdraw"));
const collectionLikes_1 = __importDefault(require("../../model/collectionLikes"));
const collection_service_1 = require("../../service/collection.service");
const fs_1 = __importDefault(require("fs"));
const storage_1 = require("@google-cloud/storage");
const utility_1 = require("../../utils/utility");
const googleCloud = new storage_1.Storage({
    projectId: process.env.PROJECT_ID,
    credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY,
    },
});
const profileBucket = googleCloud.bucket(process.env.GOOGLE_BUCKET);
const createCollection = (id, body, file) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> createCollection()`);
    let data = { error: false, message: "" };
    if (!body.title || body.title.trim().length < 1) {
        data = {
            error: true,
            message: "Title is required",
        };
        return data;
    }
    if (body.title.trim().length > 20) {
        data = {
            error: true,
            message: "Collection title length must be less than equals to 20 characters",
        };
        return data;
    }
    if (data.error) {
        return data;
    }
    if (body.title) {
        const existTitle = yield collection_1.default.findOne({
            title: body.title.toLocaleLowerCase(),
            status: "ACTIVE",
        });
        if (existTitle) {
            const data = { error: true, message: "Collection title is taken" };
            return data;
        }
    }
    let createData = {};
    createData = yield (0, exports.uploadProfilePromise)(file);
    createData = Object.assign(Object.assign({}, createData), { title: body.title.toLocaleLowerCase(), ownerId: id });
    yield (0, collection_service_1.addUserCollection)(createData);
    data = { error: false, message: "Collection Added Successfully" };
    return data;
});
exports.createCollection = createCollection;
const uploadProfilePromise = (file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    const profileData = fs_1.default.readFileSync(file.path);
    const blobProfile = profileBucket.file(`profile-${file.filename}`);
    return new Promise((resolve, reject) => {
        const blobStream = blobProfile.createWriteStream({ resumable: false });
        blobStream.on("error", (err) => {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
        });
        blobStream.on("finish", () => __awaiter(void 0, void 0, void 0, function* () {
            updateData = Object.assign(Object.assign({}, updateData), { image: `https://storage.googleapis.com/${profileBucket.name}/${blobProfile.name}` });
            resolve(updateData);
        }));
        blobStream.end(profileData);
        fs_1.default.unlink(file.path, () => {
            console.log("successfully Deleted");
        });
    });
});
exports.uploadProfilePromise = uploadProfilePromise;
const getMyCollection1 = (query, options, id) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollection()`);
    let filter = {};
    tx_1.default;
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.receiverUid) {
        filter = Object.assign(Object.assign({}, filter), { receiverUid: query.receiverUid });
    }
    if (query.status && query.status != "ALL") {
        filter = Object.assign(Object.assign({}, filter), { status: query.status });
    }
    if (query.senderUid) {
        filter = Object.assign(Object.assign({}, filter), { senderUid: query.senderUid });
    }
    if (query.txId) {
        filter = Object.assign(Object.assign({}, filter), { txId: query.txId });
    }
    if (query.search) {
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    console.log(filter);
    return yield commonGetCollectionFunctionX(filter, options, query);
});
exports.getMyCollection1 = getMyCollection1;
const commonGetCollectionFunctionX = (filter, options, query) => __awaiter(void 0, void 0, void 0, function* () {
    const pipeline = (0, collection_service_1.getMyCollectionListPipelineY)(filter, options, false);
    let collectionList = yield tx_1.default.aggregate(pipeline).exec();
    let data = {};
    const count = yield tx_1.default.find(Object.assign({}, filter)).count();
    console.log(collectionList.length);
    if (collectionList && collectionList.length > 0) {
        data = {
            error: false,
            message: "All Orders Fetched Successfully",
            data: {
                count,
                totalItems: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: collectionList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: collectionList,
            },
        };
        return data;
    }
    data = {
        error: false,
        message: "All Collection Fetched Successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: collectionList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
const commonGetCollectionFunctionXY = (filter, options, query) => __awaiter(void 0, void 0, void 0, function* () {
    const pipeline = (0, collection_service_1.getMyCollectionListPipelineY)(filter, options, false);
    let collectionList = yield withdraw_1.default.aggregate(pipeline).exec();
    let data = {};
    const count = yield withdraw_1.default.find(Object.assign({}, filter)).count();
    console.log(collectionList.length);
    if (collectionList && collectionList.length > 0) {
        data = {
            error: false,
            message: "All Orders Fetched Successfully",
            data: {
                count,
                totalItems: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: collectionList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: collectionList,
            },
        };
        return data;
    }
    data = {
        error: false,
        message: "All Collection Fetched Successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: collectionList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
const commonGetCollectionFunction = (filter, options, query) => __awaiter(void 0, void 0, void 0, function* () {
    const pipeline = (0, collection_service_1.getMyCollectionListPipeline)(filter, options, false);
    let collectionList = yield collection_1.default.aggregate(pipeline).exec();
    let data = {};
    const count = yield collection_1.default.find(Object.assign({}, filter)).count();
    console.log(collectionList.length);
    if (collectionList && collectionList.length > 0) {
        data = {
            error: false,
            message: "All Collection Fetched Successfully",
            data: {
                count,
                totalItems: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: collectionList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: collectionList,
            },
        };
        return data;
    }
    data = {
        error: false,
        message: "All Collection Fetched Successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: collectionList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
const getAllUsersCollection = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getAllUsersCollection()`);
    let filter = {};
    if (query.authUserId) {
        filter = Object.assign(Object.assign({}, filter), { authUserId: query.authUserId });
    }
    if (query.userId) {
        filter = Object.assign(Object.assign({}, filter), { ownerId: query.userId });
    }
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.search) {
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    return yield commonGetCollectionFunction(filter, options, query);
});
exports.getAllUsersCollection = getAllUsersCollection;
const getCollectionDetails = (query) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getCollectionDetails()`);
    let pipeline = [];
    if (query.user_id) {
        pipeline = [
            ...pipeline,
            {
                $lookup: {
                    from: "collection_likes",
                    let: { collection_id: "$collection_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$collection_id", "$$collection_id"] },
                                        { $eq: ["$liked", true] },
                                        {
                                            $eq: ["$user_id", query.user_id],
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
                    is_liked: {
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
    let collectionExist = yield collection_1.default.aggregate([
        ...pipeline,
        { $match: { is_deleted: false, collection_id: query.collection_id } },
        {
            $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "user_id",
                as: "userData",
            },
        },
        { $unwind: "$collection_data" },
        {
            $lookup: {
                from: "artworks",
                localField: "collection_data.art_work_id",
                foreignField: "art_work_id",
                as: "artWorkData",
            },
        },
        { $unwind: "$artWorkData" },
        {
            $lookup: {
                from: "coins",
                let: { coin_id: "$artWorkData.sale_coin" },
                pipeline: [
                    { $match: { $expr: { $in: ["$$coin_id", "$coins.id"] } } },
                    { $unwind: "$coins" },
                    { $match: { $expr: { $eq: ["$coins.id", "$$coin_id"] } } },
                ],
                as: "coinData",
            },
        },
        {
            $group: {
                _id: "$_id",
                user_id: { $first: "$user_id" },
                is_liked: { $first: "$is_liked" },
                title: { $first: "$title" },
                collection_data: {
                    $push: {
                        _id: "$artWorkData._id",
                        user_id: "$artWorkData.user_id",
                        title: "$artWorkData.title",
                        art_work_category: "$artWorkData.art_work_category",
                        formOfSale: "$artWorkData.formOfSale",
                        total_sale_quantity: "$artWorkData.total_sale_quantity",
                        contract_type: "$artWorkData.contract_type",
                        contract_address: "$artWorkData.contract_address",
                        files: "$artWorkData.files",
                        sale_coin: "$artWorkData.sale_coin",
                        mint_nft: "$artWorkData.mint_nft",
                        sale_price: "$artWorkData.sale_price",
                        common_art_id: "$artWorkData.common_art_id",
                        description: "$artWorkData.description",
                        royalty: "$artWorkData.royalty",
                        mint_response: "$artWorkData.mint_response",
                        selling_available: "$artWorkData.selling_available",
                        nft_token: "$artWorkData.nft_token",
                        art_work_id: "$artWorkData.art_work_id",
                        parent_art_work_id: "$artWorkData.parent_art_work_id",
                        updatedAt: "$artWorkData.updatedAt",
                        coin_id: { $arrayElemAt: ["$coinData.coins.id", 0] },
                        coin_name: { $arrayElemAt: ["$coinData.coins.coin_name", 0] },
                    },
                },
                collection_id: { $first: "$collection_id" },
                updatedAt: { $first: "$updatedAt" },
                updated_at: { $first: "$updated_at" },
                userData: { $first: "$userData" },
            },
        },
        {
            $lookup: {
                from: "collection_likes",
                let: { collection_id: "$collection_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$collection_id", "$$collection_id"] },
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
                title: 1,
                is_liked: 1,
                collection_data: 1,
                collection_id: 1,
                updatedAt: 1,
                creator: {
                    creator_nickname: { $arrayElemAt: ["$userData.nickname", 0] },
                    creator_profile: { $arrayElemAt: ["$userData.profile_image", 0] },
                    creator_cover: { $arrayElemAt: ["$userData.cover_image", 0] },
                    creator_email: { $arrayElemAt: ["$userData.email", 0] },
                },
                totalLikes: { $size: "$collectionLikes" },
            },
        },
    ]);
    if (!collectionExist || collectionExist.length <= 0) {
        const data = { error: true, message: "Collection Not Found" };
        return data;
    }
    let collectionData = {};
    let artWorkData = [];
    yield Promise.all(collectionExist[0].collection_data.map((data) => __awaiter(void 0, void 0, void 0, function* () {
        const userData = yield user_1.default.find({ user_id: data.user_id });
        let currentUserData;
        if (data.current_owner_id !== null &&
            data.current_owner_id !== undefined) {
            currentUserData = yield user_1.default.find({
                user_id: data.current_owner_id,
            });
        }
        else {
            currentUserData = userData;
        }
        artWorkData.push(Object.assign(Object.assign({}, data), { art_work: data.title, creator: {
            // creator_nickname: userData[0].nickname,
            // creator_about: userData[0].about_me,
            // user_id: userData[0].user_id,
            // user_profile: userData[0].profile_image,
            // user_cover: userData[0].cover_image,
            // creator_email: userData[0].email,
            }, current_owner: {
                current_owner_nickname: currentUserData[0].nickname,
                current_owner_profile: currentUserData[0].profile_image,
                current_owner_about_me: currentUserData[0].about_me,
                current_owner_id: currentUserData[0].user_id,
                current_owner_email: currentUserData[0].email,
            } }));
    })));
    collectionData = Object.assign(Object.assign({}, collectionExist[0]), { collection_data: artWorkData });
    const data = {
        error: false,
        message: "Collection Details Fetched",
        data: collectionData,
    };
    return data;
});
exports.getCollectionDetails = getCollectionDetails;
const editCollection = (ownerId, _id, body, file) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editCollection()`);
    console.log(ownerId);
    console.log(_id);
    const collectionExist = yield collection_1.default.find({
        ownerId,
        _id,
        status: "ACTIVE",
    });
    let data = { error: false, message: "" };
    if (!collectionExist || collectionExist.length <= 0) {
        data = { error: true, message: "Collection Not Found" };
        return data;
    }
    let createData = {};
    if (file) {
        createData = yield (0, exports.uploadProfilePromise)(file);
    }
    if (!body.title) {
        body.title = collectionExist[0].title;
    }
    else {
        const existTitle = yield collection_1.default.findOne({
            title: body.title.toLocaleLowerCase(),
        });
        if (existTitle) {
            const data = {
                error: true,
                message: "Collection title is taken choose another",
            };
            return data;
        }
    }
    if (!createData) {
        createData = {
            image: collectionExist[0].image,
        };
    }
    if (data.error) {
        return data;
    }
    createData = Object.assign(Object.assign({}, createData), { title: body.title.toLocaleLowerCase() });
    yield collection_1.default.findOneAndUpdate({ ownerId, _id }, { $set: createData });
    data = { error: false, message: "Collection Edited Successfully" };
    return data;
});
exports.editCollection = editCollection;
const deleteCollection = (ownerId, _id) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> deleteCollection()`);
    const collectionExist = yield collection_1.default.find({
        ownerId,
        status: "ACTIVE",
        _id,
    });
    let data = { error: false, message: "" };
    if (!collectionExist || collectionExist.length <= 0) {
        data = { error: true, message: "Collection Not Found" };
        return data;
    }
    yield collection_1.default.findOneAndUpdate({ ownerId, _id }, { $set: { status: "DELETED" } });
    data = { error: false, message: "Collection Deleted Successfully" };
    return data;
});
exports.deleteCollection = deleteCollection;
const likeCollection = (userId, collectionId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> likeCollection()`);
    const [collectionData, collectionLiked] = yield Promise.all([
        collection_1.default.find({ _id: collectionId }),
        collectionLikes_1.default.find({ collectionId, userId }),
    ]);
    let data = { error: false, message: "" };
    if (!collectionData && collectionData.length < 0) {
        data = { error: true, message: "Collection not found" };
        return data;
    }
    if (!collectionLiked || collectionLiked.length <= 0) {
        const likeAdded = new collectionLikes_1.default({
            collectionId,
            userId,
            liked: true,
        });
        Promise.resolve(likeAdded.save());
        data = { error: false, message: "Liked Added Successfully" };
        return data;
    }
    else {
        yield collectionLikes_1.default.findOneAndUpdate({ userId, collectionId }, { $set: { liked: !collectionLiked[0].liked } });
        if (!collectionLiked[0].liked === false) {
            data = { error: false, message: "Liked removed Successfully" };
        }
        else {
            data = { error: false, message: "Liked Added Successfully" };
        }
        return data;
    }
});
exports.likeCollection = likeCollection;
const addNFT = (userId, collectionId, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editCollection()`);
    const collectionExist = yield collection_1.default.find({
        ownerId: userId,
        _id: collectionId,
        status: "ACTIVE",
    });
    let data = { error: false, message: "" };
    if (!collectionExist || collectionExist.length <= 0) {
        data = { error: true, message: "Collection Not Found" };
        return data;
    }
    const collectionData = body;
    yield Promise.all(collectionData.map((collection) => __awaiter(void 0, void 0, void 0, function* () {
        const [artWorkExist, artWorkInUse] = yield Promise.all([
            nft_1.default.find({
                ownerId: userId,
                _id: collection.nftId,
            }),
            collection_1.default.find({
                ownerId: userId,
                status: "ACTIVE",
                $or: [{ _id: { $ne: collectionId } }, { _id: { $eq: collectionId } }],
                collectionData: {
                    $elemMatch: { nftId: collection.nftId },
                },
            }),
        ]);
        if (!artWorkExist || artWorkExist.length <= 0) {
            data = { error: true, message: "Art work does not exist" };
            return data;
        }
        if (artWorkInUse && artWorkInUse.length >= 1) {
            data = {
                error: true,
                message: "Art work Already in use or Already Added",
            };
            return data;
        }
        return data;
    })));
    if (data.error) {
        return data;
    }
    yield Promise.all(collectionData.map((collection) => __awaiter(void 0, void 0, void 0, function* () {
        yield collection_1.default.findOneAndUpdate({ userId, _id: collectionId }, { $push: { collectionData: { nftId: collection.nftId } } });
    })));
    data = { error: false, message: "NFT Added Successfully" };
    return data;
});
exports.addNFT = addNFT;
const removeNFT = (userId, collectionId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editCollection()`);
    const collectionExist = yield collection_1.default.find({
        ownerId: userId,
        _id: collectionId,
        status: "ACTIVE",
        collectionData: {
            $elemMatch: { nftId },
        },
    });
    let data = { error: false, message: "" };
    if (!collectionExist || collectionExist.length <= 0) {
        data = { error: true, message: "NFT Not Found" };
        return data;
    }
    if (data.error) {
        return data;
    }
    yield collection_1.default.findOneAndUpdate({ userId, _id: collectionId }, { $pull: { collectionData: { nftId } } });
    data = { error: false, message: "NFT deleted Successfully " };
    return data;
});
exports.removeNFT = removeNFT;
const getUserCollection = (query) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getAllUsersCollection()`);
    let data = { error: false, message: "", data: {} };
    if (!query.collectionId) {
        data = { error: true, message: "Collection ID is required", data: {} };
        return data;
    }
    const pipeline = (0, collection_service_1.getMyCollectionListPipeline1)(query);
    let collectionList = yield collection_1.default.aggregate(pipeline).exec();
    if (!collectionList || collectionList.length <= 0) {
        data = { error: true, message: "Collection Not Found", data: {} };
        return data;
    }
    data = {
        error: false,
        message: "Collection Found",
        data: collectionList[0],
    };
    return data;
});
exports.getUserCollection = getUserCollection;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5yZXBvLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicmVwb3NpdG9yeS9jb2xsZWN0aW9uL2NvbGxlY3Rpb24ucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQSxnREFBb0Q7QUFDcEQsMERBQXVDO0FBQ3ZDLHdEQUFxQztBQUNyQyx3RUFBcUQ7QUFDckQsNERBQXlDO0FBQ3pDLG9FQUFpRDtBQUNqRCxrRkFBK0Q7QUFDL0QseUVBSzBDO0FBQzFDLDRDQUFvQjtBQUNwQixtREFBZ0Q7QUFFaEQsaURBQW9FO0FBR3BFLE1BQU0sV0FBVyxHQUFHLElBQUksaUJBQU8sQ0FBQztJQUM5QixTQUFTLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVO0lBQ2pDLFdBQVcsRUFBRTtRQUNYLFlBQVksRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLG1CQUFtQjtRQUM3QyxXQUFXLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxrQkFBa0I7S0FDNUM7Q0FDRixDQUFDLENBQUM7QUFFSCxNQUFNLGFBQWEsR0FBRyxXQUFXLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUM7QUFFN0QsTUFBTSxnQkFBZ0IsR0FBRyxDQUFPLEVBQVUsRUFBRSxJQUFTLEVBQUUsSUFBUyxFQUFFLEVBQUU7SUFDekUsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLHVCQUF1QixDQUFDLENBQUM7SUFFaEQsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQztJQUV6QyxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssSUFBSSxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksRUFBRSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDL0MsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLElBQUk7WUFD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