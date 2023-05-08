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
exports.getUserCollection = exports.removeNFT = exports.addNFT = exports.likeCollection = exports.deleteCollection = exports.editCollection = exports.getCollectionDetails = exports.getAllUsersCollection = exports.getMyCollection = exports.uploadProfilePromise = exports.createCollection = void 0;
const logger_1 = require("../../config/logger");
const nft_1 = __importDefault(require("../../model/nft"));
const cc_1 = __importDefault(require("../../model/cc"));
const user_1 = __importDefault(require("../../model/user"));
const collectionLikes_1 = __importDefault(require("../../model/collectionLikes"));
const cc_service_1 = require("../../service/cc.service");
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
const createCollection = (id, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> createCollection()`);
    let data = { error: false, message: "" };
    yield (0, cc_service_1.addUserCollection)(body);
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
const getMyCollection = (user_id, query, options, collectionId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getMyCollection()`);
    let filter = {};
    const user = yield user_1.default.findOne({ _id: user_id });
    filter = Object.assign(Object.assign({}, filter), { uid: user.uid });
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (collectionId) {
        filter = Object.assign(Object.assign({}, filter), { _id: collectionId });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.search) {
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    return yield commonGetCollectionFunctionX(filter, options, query);
});
exports.getMyCollection = getMyCollection;
const commonGetCollectionFunctionX = (filter, options, query) => __awaiter(void 0, void 0, void 0, function* () {
    const pipeline = (0, cc_service_1.getMyCollectionListPipelineY)(filter, options, false);
    let collectionList = yield cc_1.default.aggregate(pipeline).exec();
    let data = {};
    const count = yield cc_1.default.find(Object.assign({}, filter)).count();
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
const commonGetCollectionFunction = (filter, options, query) => __awaiter(void 0, void 0, void 0, function* () {
    const pipeline = (0, cc_service_1.getMyCollectionListPipeline)(filter, options, false);
    let collectionList = yield cc_1.default.aggregate(pipeline).exec();
    let data = {};
    const count = yield cc_1.default.find(Object.assign({}, filter)).count();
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
    let collectionExist = yield cc_1.default.aggregate([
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
    const collectionExist = yield cc_1.default.find({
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
    if (data.error) {
        return data;
    }
    createData = Object.assign(Object.assign({}, createData), { title: body.title.toLocaleLowerCase() });
    yield cc_1.default.findOneAndUpdate({ ownerId, _id }, { $set: createData });
    data = { error: false, message: "Collection Edited Successfully" };
    return data;
});
exports.editCollection = editCollection;
const deleteCollection = (ownerId, _id) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> deleteCollection()`);
    let data = { error: false, message: "" };
    const userData = yield user_1.default.findOne({ _id: ownerId });
    if ((userData === null || userData === void 0 ? void 0 : userData.selectedChannel) == _id) {
        data = { error: true, message: "Cannot Delete Selected Channel" };
        return data;
    }
    const collectionExist = yield cc_1.default.find({
        status: "ACTIVE",
        _id,
    });
    if (!collectionExist || collectionExist.length <= 0) {
        data = { error: true, message: "Account Not Found" };
        return data;
    }
    yield cc_1.default.findOneAndUpdate({ _id }, { $set: { status: "DELETED" } });
    data = { error: false, message: "Account Deleted Successfully" };
    return data;
});
exports.deleteCollection = deleteCollection;
const likeCollection = (userId, collectionId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> likeCollection()`);
    const [collectionData, collectionLiked] = yield Promise.all([
        cc_1.default.find({ _id: collectionId }),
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
    const collectionExist = yield cc_1.default.find({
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
            cc_1.default.find({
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
        yield cc_1.default.findOneAndUpdate({ userId, _id: collectionId }, { $push: { collectionData: { nftId: collection.nftId } } });
    })));
    data = { error: false, message: "NFT Added Successfully" };
    return data;
});
exports.addNFT = addNFT;
const removeNFT = (userId, collectionId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editCollection()`);
    const collectionExist = yield cc_1.default.find({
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
    yield cc_1.default.findOneAndUpdate({ userId, _id: collectionId }, { $pull: { collectionData: { nftId } } });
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
    const pipeline = (0, cc_service_1.getMyCollectionListPipeline1)(query);
    let collectionList = yield cc_1.default.aggregate(pipeline).exec();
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2MucmVwby5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInJlcG9zaXRvcnkvY2MvY2MucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQSxnREFBb0Q7QUFDcEQsMERBQXVDO0FBQ3ZDLHdEQUE2QztBQUM3Qyw0REFBeUM7QUFDekMsa0ZBQStEO0FBQy9ELHlEQUtrQztBQUNsQyw0Q0FBb0I7QUFDcEIsbURBQWdEO0FBRWhELGlEQUFvRTtBQUdwRSxNQUFNLFdBQVcsR0FBRyxJQUFJLGlCQUFPLENBQUM7SUFDOUIsU0FBUyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsVUFBVTtJQUNqQyxXQUFXLEVBQUU7UUFDWCxZQUFZLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxtQkFBbUI7UUFDN0MsV0FBVyxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsa0JBQWtCO0tBQzVDO0NBQ0YsQ0FBQyxDQUFDO0FBRUgsTUFBTSxhQUFhLEdBQUcsV0FBVyxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsQ0FBQyxDQUFDO0FBRTdELE1BQU0sZ0JBQWdCLEdBQUcsQ0FBTyxFQUFVLEVBQUUsSUFBUyxFQUFFLEVBQUU7SUFDOUQsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLHVCQUF1QixDQUFDLENBQUM7SUFFaEQsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQztJQUV6QyxNQUFNLElBQUEsOEJBQWlCLEVBQUMsSUFBSSxDQUFDLENBQUM7SUFDOUIsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsK0JBQStCLEVBQUUsQ0FBQztJQUNsRSxPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBUlcsUUFBQSxnQkFBZ0Isb0JBUTNCO0FBRUssTUFBTSxvQkFBb0IsR0FBRyxDQUFPLElBQVMsRUFBRSxFQUFFO0lBQ3RELElBQUksVUFBVSxHQUFHLEVBQUUsQ0FBQztJQUNwQixNQUFNLFdBQVcsR0FBRyxZQUFFLENBQUMsWUFBWSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUMvQyxNQUFNLFdBQVcsR0FBRyxhQUFhLENBQUMsSUFBSSxDQUFDLFdBQVcsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDLENBQUM7SUFFbkUsT0FBTyxJQUFJLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtRQUNyQyxNQUFNLFVBQVUsR0FBRyxXQUFXLENBQUMsaUJBQWlCLENBQUMsRUFBRSxTQUFTLEVBQUUsS0FBSyxFQUFFLENBQUMsQ0FBQztRQUN2RSxVQUFVLENBQUMsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDLEdBQUcsRUFBRSxFQUFFO1lBQzdCLFlBQUUsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLElBQUksRUFBRSxHQUFHLEVBQUU7Z0JBQ3hCLE9BQU8sQ0FBQyxHQUFHLENBQUMsc0JBQXNCLENBQUMsQ0FBQztZQUN0QyxDQUFDLENBQUMsQ0FBQztRQUNMLENBQUMsQ0FBQyxDQUFDO1FBRUgsVUFBVSxDQUFDLEVBQUUsQ0FBQyxRQUFRLEVBQUUsR0FBUyxFQUFFO1lBQ2pDLFVBQVUsbUNBQ0wsVUFBVSxLQUNiLEtBQUssRUFBRSxrQ0FBa0MsYUFBYSxDQUFDLElBQUksSUFBSSxXQUFXLENBQUMsSUFBSSxFQUFFLEdBQ2xGLENBQUM7WUFDRixPQUFPLENBQUMsVUFBVSxDQUFDLENBQUM7UUFDdEIsQ0FBQyxDQUFBLENBQUMsQ0FBQztRQUNILFVBQVUsQ0FBQyxHQUFHLENBQUMsV0FBVyxDQUFDLENBQUM7UUFDNUIsWUFBRSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLEdBQUcsRUFBRTtZQUN4QixPQUFPLENBQUMsR0FBRyxDQUFDLHNCQUFzQixDQUFDLENBQUM7UUFDdEMsQ0FBQyxDQUFDLENBQUM7SUFDTCxDQUFDLENBQUMsQ0FBQztBQUNMLENBQUMsQ0FBQSxDQUFDO0FBekJXLFFBQUEsb0JBQW9CLHdCQXlCL0I7QUFFSyxNQUFNLGVBQWUsR0FBRyxDQUM3QixPQUFlLEVBQ2YsS0FBVSxFQUNWLE9BQVksRUFDWixZQUFrQixFQUNsQixFQUFFO0lBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLHNCQUFzQixDQUFDLENBQUM7SUFDL0MsSUFBSSxNQUFNLEdBQUcsRUFBRSxDQUFDO0lBQ2hCLE1BQU0sSUFBSSxHQUFHLE1BQU0sY0FBUyxDQUFDLE9BQU8sQ0FBQyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDO0lBQ3ZELE1BQU0sbUNBQVEsTUFBTSxLQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsR0FBRyxHQUFFLENBQUM7SUFDdEMsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sRUFBRSxLQUFLLENBQUMsTUFBTSxHQUFFLENBQUM7S0FDOUM7SUFDRCxJQUFJLFlBQVksRUFBRTtRQUNoQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxHQUFHLEVBQUUsWUFBWSxHQUFFLENBQUM7S0FDM0M7SUFDRCxJQUFJLEtBQUssQ0FBQyxPQUFPLEVBQUU7UUFDakIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxPQUFPLEdBQUUsQ0FBQztLQUNoRDtJQUNELElBQUksS0FBSyxDQUFDLE1BQU0sRUFBRTtRQUNoQixNQUFNLE1BQU0sR0FBRyxJQUFBLDBCQUFnQixFQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUM5QyxNQUFNLG1DQUFRLE1BQU0sS0FBRSxNQUFNLEdBQUUsQ0FBQztLQUNoQztJQUVELE9BQU8sTUFBTSw0QkFBNEIsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0FBQ3BFLENBQUMsQ0FBQSxDQUFDO0FBekJXLFFBQUEsZUFBZSxtQkF5QjFCO0FBRUYsTUFBTSw0QkFBNEIsR0FBRyxDQUNuQyxNQUFXLEVBQ1gsT0FBWSxFQUNaLEtBQVcsRUFDWCxFQUFFO0lBQ0YsTUFBTSxRQUFRLEdBQUcsSUFBQSx5Q0FBNEIsRUFBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ3RFLElBQUksY0FBYyxHQUFHLE1BQU0sWUFBZSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUN0RSxJQUFJLElBQUksR0FBRyxFQUFFLENBQUM7SUFDZCxNQUFNLEtBQUssR0FBRyxNQUFNLFlBQWUsQ0FBQyxJQUFJLG1CQUFNLE1BQU0sRUFBRyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQ2hFLElBQUksY0FBYyxJQUFJLGNBQWMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1FBQy9DLElBQUksR0FBRztZQUNMLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLHFDQUFxQztZQUM5QyxJQUFJLEVBQUU7Z0JBQ0osS0FBSztnQkFDTCxVQUFVLEVBQUUsS0FBSztnQkFDakIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO29CQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7b0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUM3QyxnQkFBZ0IsRUFBRSxjQUFjLENBQUMsTUFBTTtnQkFDdkMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMzRCxJQUFJLEVBQUUsY0FBYzthQUNyQjtTQUNGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUscUNBQXFDO1FBQzlDLElBQUksRUFBRTtZQUNKLFVBQVUsRUFBRSxDQUFDO1lBQ2IsS0FBSyxFQUFFLENBQUM7WUFDUixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLGNBQWMsQ0FBQyxNQUFNO1lBQ3ZDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBQ0YsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFFRixNQUFNLDJCQUEyQixHQUFHLENBQ2xDLE1BQVcsRUFDWCxPQUFZLEVBQ1osS0FBVyxFQUNYLEVBQUU7SUFDRixNQUFNLFFBQVEsR0FBRyxJQUFBLHdDQUEyQixFQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFDckUsSUFBSSxjQUFjLEdBQUcsTUFBTSxZQUFlLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBRXRFLElBQUksSUFBSSxHQUFHLEVBQUUsQ0FBQztJQUNkLE1BQU0sS0FBSyxHQUFHLE1BQU0sWUFBZSxDQUFDLElBQUksbUJBQU0sTUFBTSxFQUFHLENBQUMsS0FBSyxFQUFFLENBQUM7SUFDaEUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxjQUFjLENBQUMsTUFBTSxDQUFDLENBQUM7SUFDbkMsSUFBSSxjQUFjLElBQUksY0FBYyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDL0MsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLEtBQUs7WUFDWixPQUFPLEVBQUUscUNBQXFDO1lBQzlDLElBQUksRUFBRTtnQkFDSixLQUFLO2dCQUNMLFVBQVUsRUFBRSxLQUFLO2dCQUNqQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDaEMsVUFBVSxFQUNSLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7b0JBQ25FLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsQ0FBQztvQkFDN0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUM7Z0JBQzdDLGdCQUFnQixFQUFFLGNBQWMsQ0FBQyxNQUFNO2dCQUN2QyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQzNELElBQUksRUFBRSxjQUFjO2FBQ3JCO1NBQ0YsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLEdBQUc7UUFDTCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxxQ0FBcUM7UUFDOUMsSUFBSSxFQUFFO1lBQ0osVUFBVSxFQUFFLENBQUM7WUFDYixLQUFLLEVBQUUsQ0FBQztZQUNSLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7WUFDaEMsVUFBVSxFQUNSLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ25FLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsQ0FBQztnQkFDN0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDN0MsZ0JBQWdCLEVBQUUsY0FBYyxDQUFDLE1BQU07WUFDdkMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1lBQzNELElBQUksRUFBRSxFQUFFO1NBQ1Q7S0FDRixDQUFDO0lBQ0YsT0FBTyxJQUFJLENBQUM7QUFDZCxDQUFDLENBQUEsQ0FBQztBQUNLLE1BQU0scUJBQXFCLEdBQUcsQ0FBTyxLQUFVLEVBQUUsT0FBWSxFQUFFLEVBQUU7SUFDdEUsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLDRCQUE0QixDQUFDLENBQUM7SUFDckQsSUFBSSxNQUFNLEdBQUcsRUFBRSxDQUFDO0lBQ2hCLElBQUksS0FBSyxDQUFDLFVBQVUsRUFBRTtRQUNwQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxVQUFVLEVBQUUsS0FBSyxDQUFDLFVBQVUsR0FBRSxDQUFDO0tBQ3REO0lBRUQsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE9BQU8sRUFBRSxLQUFLLENBQUMsTUFBTSxHQUFFLENBQUM7S0FDL0M7SUFDRCxJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE9BQU8sRUFBRTtRQUNqQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRSxDQUFDO0tBQ2hEO0lBQ0QsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sTUFBTSxHQUFHLElBQUEsMEJBQWdCLEVBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQzlDLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sR0FBRSxDQUFDO0tBQ2hDO0lBRUQsT0FBTyxNQUFNLDJCQUEyQixDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7QUFDbkUsQ0FBQyxDQUFBLENBQUM7QUF0QlcsUUFBQSxxQkFBcUIseUJBc0JoQztBQUVLLE1BQU0sb0JBQW9CLEdBQUcsQ0FBTyxLQUFVLEVBQUUsRUFBRTtJQUN2RCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsMkJBQTJCLENBQUMsQ0FBQztJQUVwRCxJQUFJLFFBQVEsR0FBRyxFQUFFLENBQUM7SUFDbEIsSUFBSSxLQUFLLENBQUMsT0FBTyxFQUFFO1FBQ2pCLFFBQVEsR0FBRztZQUNULEdBQUcsUUFBUTtZQUNYO2dCQUNFLE9BQU8sRUFBRTtvQkFDUCxJQUFJLEVBQUUsa0JBQWtCO29CQUN4QixHQUFHLEVBQUUsRUFBRSxhQUFhLEVBQUUsZ0JBQWdCLEVBQUU7b0JBQ3hDLFFBQVEsRUFBRTt3QkFDUjs0QkFDRSxNQUFNLEVBQUU7Z0NBQ04sS0FBSyxFQUFFO29DQUNMLElBQUksRUFBRTt3Q0FDSixFQUFFLEdBQUcsRUFBRSxDQUFDLGdCQUFnQixFQUFFLGlCQUFpQixDQUFDLEVBQUU7d0NBQzlDLEVBQUUsR0FBRyxFQUFFLENBQUMsUUFBUSxFQUFFLElBQUksQ0FBQyxFQUFFO3dDQUN6Qjs0Q0FDRSxHQUFHLEVBQUUsQ0FBQyxVQUFVLEVBQUUsS0FBSyxDQUFDLE9BQU8sQ0FBQzt5Q0FDakM7cUNBQ0Y7aUNBQ0Y7NkJBQ0Y7eUJBQ0Y7cUJBQ0Y7b0JBQ0QsRUFBRSxFQUFFLFNBQVM7aUJBQ2Q7YUFDRjtZQUNEO2dCQUNFLFVBQVUsRUFBRTtvQkFDVixRQUFRLEVBQUU7d0JBQ1IsS0FBSyxFQUFFOzRCQUNMLEVBQUUsRUFBRSxFQUFFLEdBQUcsRUFBRSxDQUFDLEVBQUUsS0FBSyxFQUFFLFVBQVUsRUFBRSxFQUFFLENBQUMsQ0FBQyxFQUFFOzRCQUN2QyxJQUFJLEVBQUUsSUFBSTs0QkFDVixJQUFJLEVBQUUsS0FBSzt5QkFDWjtxQkFDRjtpQkFDRjthQUNGO1NBQ0YsQ0FBQztLQUNIO0lBQ0QsSUFBSSxlQUFlLEdBQUcsTUFBTSxZQUFlLENBQUMsU0FBUyxDQUFDO1FBQ3BELEdBQUcsUUFBUTtRQUNYLEVBQUUsTUFBTSxFQUFFLEVBQUUsVUFBVSxFQUFFLEtBQUssRUFBRSxhQUFhLEVBQUUsS0FBSyxDQUFDLGFBQWEsRUFBRSxFQUFFO1FBQ3JFO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLElBQUksRUFBRSxPQUFPO2dCQUNiLFVBQVUsRUFBRSxTQUFTO2dCQUNyQixZQUFZLEVBQUUsU0FBUztnQkFDdkIsRUFBRSxFQUFFLFVBQVU7YUFDZjtTQUNGO1FBQ0QsRUFBRSxPQUFPLEVBQUUsa0JBQWtCLEVBQUU7UUFDL0I7WUFDRSxPQUFPLEVBQUU7Z0JBQ1AsSUFBSSxFQUFFLFVBQVU7Z0JBQ2hCLFVBQVUsRUFBRSw2QkFBNkI7Z0JBQ3pDLFlBQVksRUFBRSxhQUFhO2dCQUMzQixFQUFFLEVBQUUsYUFBYTthQUNsQjtTQUNGO1FBQ0QsRUFBRSxPQUFPLEVBQUUsY0FBYyxFQUFFO1FBQzNCO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLElBQUksRUFBRSxPQUFPO2dCQUNiLEdBQUcsRUFBRSxFQUFFLE9BQU8sRUFBRSx3QkFBd0IsRUFBRTtnQkFDMUMsUUFBUSxFQUFFO29CQUNSLEVBQUUsTUFBTSxFQUFFLEVBQUUsS0FBSyxFQUFFLEVBQUUsR0FBRyxFQUFFLENBQUMsV0FBVyxFQUFFLFdBQVcsQ0FBQyxFQUFFLEVBQUUsRUFBRTtvQkFDMUQsRUFBRSxPQUFPLEVBQUUsUUFBUSxFQUFFO29CQUNyQixFQUFFLE1BQU0sRUFBRSxFQUFFLEtBQUssRUFBRSxFQUFFLEdBQUcsRUFBRSxDQUFDLFdBQVcsRUFBRSxXQUFXLENBQUMsRUFBRSxFQUFFLEVBQUU7aUJBQzNEO2dCQUNELEVBQUUsRUFBRSxVQUFVO2FBQ2Y7U0FDRjtRQUNEO1lBQ0UsTUFBTSxFQUFFO2dCQUNOLEdBQUcsRUFBRSxNQUFNO2dCQUNYLE9BQU8sRUFBRSxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUU7Z0JBQy9CLFFBQVEsRUFBRSxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUU7Z0JBQ2pDLEtBQUssRUFBRSxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUU7Z0JBQzNCLGVBQWUsRUFBRTtvQkFDZixLQUFLLEVBQUU7d0JBQ0wsR0FBRyxFQUFFLGtCQUFrQjt3QkFDdkIsT0FBTyxFQUFFLHNCQUFzQjt3QkFDL0IsS0FBSyxFQUFFLG9CQUFvQjt3QkFDM0IsaUJBQWlCLEVBQUUsZ0NBQWdDO3dCQUNuRCxVQUFVLEVBQUUseUJBQXlCO3dCQUNyQyxtQkFBbUIsRUFBRSxrQ0FBa0M7d0JBQ3ZELGFBQWEsRUFBRSw0QkFBNEI7d0JBQzNDLGdCQUFnQixFQUFFLCtCQUErQjt3QkFDakQsS0FBSyxFQUFFLG9CQUFvQjt3QkFDM0IsU0FBUyxFQUFFLHdCQUF3Qjt3QkFDbkMsUUFBUSxFQUFFLHVCQUF1Qjt3QkFDakMsVUFBVSxFQUFFLHlCQUF5Qjt3QkFDckMsYUFBYSxFQUFFLDRCQUE0Qjt3QkFDM0MsV0FBVyxFQUFFLDBCQUEwQjt3QkFDdkMsT0FBTyxFQUFFLHNCQUFzQjt3QkFDL0IsYUFBYSxFQUFFLDRCQUE0Qjt3QkFDM0MsaUJBQWlCLEVBQUUsZ0NBQWdDO3dCQUNuRCxTQUFTLEVBQUUsd0JBQXdCO3dCQUNuQyxXQUFXLEVBQUUsMEJBQTBCO3dCQUN2QyxrQkFBa0IsRUFBRSxpQ0FBaUM7d0JBQ3JELFNBQVMsRUFBRSx3QkFBd0I7d0JBQ25DLE9BQU8sRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLG9CQUFvQixFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUNwRCxTQUFTLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQywyQkFBMkIsRUFBRSxDQUFDLENBQUMsRUFBRTtxQkFDOUQ7aUJBQ0Y7Z0JBQ0QsYUFBYSxFQUFFLEVBQUUsTUFBTSxFQUFFLGdCQUFnQixFQUFFO2dCQUMzQyxTQUFTLEVBQUUsRUFBRSxNQUFNLEVBQUUsWUFBWSxFQUFFO2dCQUNuQyxVQUFVLEVBQUUsRUFBRSxNQUFNLEVBQUUsYUFBYSxFQUFFO2dCQUNyQyxRQUFRLEVBQUUsRUFBRSxNQUFNLEVBQUUsV0FBVyxFQUFFO2FBQ2xDO1NBQ0Y7UUFDRDtZQUNFLE9BQU8sRUFBRTtnQkFDUCxJQUFJLEVBQUUsa0JBQWtCO2dCQUN4QixHQUFHLEVBQUUsRUFBRSxhQUFhLEVBQUUsZ0JBQWdCLEVBQUU7Z0JBQ3hDLFFBQVEsRUFBRTtvQkFDUjt3QkFDRSxNQUFNLEVBQUU7NEJBQ04sS0FBSyxFQUFFO2dDQUNMLElBQUksRUFBRTtvQ0FDSixFQUFFLEdBQUcsRUFBRSxDQUFDLGdCQUFnQixFQUFFLGlCQUFpQixDQUFDLEVBQUU7b0NBQzlDLEVBQUUsR0FBRyxFQUFFLENBQUMsUUFBUSxFQUFFLElBQUksQ0FBQyxFQUFFO2lDQUMxQjs2QkFDRjt5QkFDRjtxQkFDRjtpQkFDRjtnQkFDRCxFQUFFLEVBQUUsaUJBQWlCO2FBQ3RCO1NBQ0Y7UUFDRDtZQUNFLFFBQVEsRUFBRTtnQkFDUixHQUFHLEVBQUUsQ0FBQztnQkFDTixPQUFPLEVBQUUsQ0FBQztnQkFDVixLQUFLLEVBQUUsQ0FBQztnQkFDUixRQUFRLEVBQUUsQ0FBQztnQkFDWCxlQUFlLEVBQUUsQ0FBQztnQkFDbEIsYUFBYSxFQUFFLENBQUM7Z0JBQ2hCLFNBQVMsRUFBRSxDQUFDO2dCQUNaLE9BQU8sRUFBRTtvQkFDUCxnQkFBZ0IsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLG9CQUFvQixFQUFFLENBQUMsQ0FBQyxFQUFFO29CQUM3RCxlQUFlLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyx5QkFBeUIsRUFBRSxDQUFDLENBQUMsRUFBRTtvQkFDakUsYUFBYSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsdUJBQXVCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7b0JBQzdELGFBQWEsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLGlCQUFpQixFQUFFLENBQUMsQ0FBQyxFQUFFO2lCQUN4RDtnQkFDRCxVQUFVLEVBQUUsRUFBRSxLQUFLLEVBQUUsa0JBQWtCLEVBQUU7YUFDMUM7U0FDRjtLQUNGLENBQUMsQ0FBQztJQUVILElBQUksQ0FBQyxlQUFlLElBQUksZUFBZSxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7UUFDbkQsTUFBTSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxDQUFDO1FBQzlELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxJQUFJLGNBQWMsR0FBRyxFQUFFLENBQUM7SUFDeEIsSUFBSSxXQUFXLEdBQUcsRUFBRSxDQUFDO0lBQ3JCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDZixlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsZUFBZSxDQUFDLEdBQUcsQ0FBQyxDQUFPLElBQUksRUFBRSxFQUFFO1FBQ3BELE1BQU0sUUFBUSxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLE9BQU8sRUFBRSxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQztRQUNqRSxJQUFJLGVBQWUsQ0FBQztRQUNwQixJQUNFLElBQUksQ0FBQyxnQkFBZ0IsS0FBSyxJQUFJO1lBQzlCLElBQUksQ0FBQyxnQkFBZ0IsS0FBSyxTQUFTLEVBQ25DO1lBQ0EsZUFBZSxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQztnQkFDckMsT0FBTyxFQUFFLElBQUksQ0FBQyxnQkFBZ0I7YUFDL0IsQ0FBQyxDQUFDO1NBQ0o7YUFBTTtZQUNMLGVBQWUsR0FBRyxRQUFRLENBQUM7U0FDNUI7UUFDRCxXQUFXLENBQUMsSUFBSSxpQ0FDWCxJQUFJLEtBQ1AsUUFBUSxFQUFFLElBQUksQ0FBQyxLQUFLLEVBQ3BCLE9BQU8sRUFBRTtZQUNQLDBDQUEwQztZQUMxQyx1Q0FBdUM7WUFDdkMsZ0NBQWdDO1lBQ2hDLDJDQUEyQztZQUMzQyx1Q0FBdUM7WUFDdkMsb0NBQW9DO2FBQ3JDLEVBQ0QsYUFBYSxFQUFFO2dCQUNiLHNCQUFzQixFQUFFLGVBQWUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRO2dCQUNuRCxxQkFBcUIsRUFBRSxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYTtnQkFDdkQsc0JBQXNCLEVBQUUsZUFBZSxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVE7Z0JBQ25ELGdCQUFnQixFQUFFLGVBQWUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPO2dCQUM1QyxtQkFBbUIsRUFBRSxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSzthQUM5QyxJQUNELENBQUM7SUFDTCxDQUFDLENBQUEsQ0FBQyxDQUNILENBQUM7SUFDRixjQUFjLG1DQUFRLGVBQWUsQ0FBQyxDQUFDLENBQUMsS0FBRSxlQUFlLEVBQUUsV0FBVyxHQUFFLENBQUM7SUFDekUsTUFBTSxJQUFJLEdBQUc7UUFDWCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSw0QkFBNEI7UUFDckMsSUFBSSxFQUFFLGNBQWM7S0FDckIsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUExTVcsUUFBQSxvQkFBb0Isd0JBME0vQjtBQUVLLE1BQU0sY0FBYyxHQUFHLENBQzVCLE9BQWUsRUFDZixHQUFRLEVBQ1IsSUFBUyxFQUNULElBQVUsRUFDVixFQUFFO0lBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLHFCQUFxQixDQUFDLENBQUM7SUFDOUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztJQUNyQixPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO0lBRWpCLE1BQU0sZUFBZSxHQUFHLE1BQU0sWUFBZSxDQUFDLElBQUksQ0FBQztRQUNqRCxPQUFPO1FBQ1AsR0FBRztRQUNILE1BQU0sRUFBRSxRQUFRO0tBQ2pCLENBQUMsQ0FBQztJQUNILElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDekMsSUFBSSxDQUFDLGVBQWUsSUFBSSxlQUFlLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtRQUNuRCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxDQUFDO1FBQ3hELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLFVBQVUsR0FBRyxFQUFFLENBQUM7SUFDcEIsSUFBSSxJQUFJLEVBQUU7UUFDUixVQUFVLEdBQUcsTUFBTSxJQUFBLDRCQUFvQixFQUFDLElBQUksQ0FBQyxDQUFDO0tBQy9DO0lBRUQsSUFBSSxJQUFJLENBQUMsS0FBSyxFQUFFO1FBQ2QsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELFVBQVUsbUNBQ0wsVUFBVSxLQUNiLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLGlCQUFpQixFQUFFLEdBQ3RDLENBQUM7SUFDRixNQUFNLFlBQWUsQ0FBQyxnQkFBZ0IsQ0FDcEMsRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQ2hCLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBRSxDQUNyQixDQUFDO0lBQ0YsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsZ0NBQWdDLEVBQUUsQ0FBQztJQUNuRSxPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBdkNXLFFBQUEsY0FBYyxrQkF1Q3pCO0FBRUssTUFBTSxnQkFBZ0IsR0FBRyxDQUFPLE9BQWUsRUFBRSxHQUFRLEVBQUUsRUFBRTtJQUNsRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUNoRCxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBRXpDLE1BQU0sUUFBUSxHQUFHLE1BQU0sY0FBUyxDQUFDLE9BQU8sQ0FBQyxFQUFDLEdBQUcsRUFBQyxPQUFPLEVBQUMsQ0FBQyxDQUFBO0lBQ3ZELElBQUcsQ0FBQSxRQUFRLGFBQVIsUUFBUSx1QkFBUixRQUFRLENBQUUsZUFBZSxLQUFJLEdBQUcsRUFBQztRQUNsQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxnQ0FBZ0MsRUFBRSxDQUFDO1FBQ2xFLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxNQUFNLGVBQWUsR0FBRyxNQUFNLFlBQWUsQ0FBQyxJQUFJLENBQUM7UUFDakQsTUFBTSxFQUFFLFFBQVE7UUFDaEIsR0FBRztLQUNKLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxlQUFlLElBQUksZUFBZSxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7UUFDbkQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsbUJBQW1CLEVBQUUsQ0FBQztRQUNyRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsTUFBTSxZQUFlLENBQUMsZ0JBQWdCLENBQ3BDLEVBQUUsR0FBRyxFQUFFLEVBQ1AsRUFBRSxJQUFJLEVBQUUsRUFBRSxNQUFNLEVBQUUsU0FBUyxFQUFFLEVBQUUsQ0FDaEMsQ0FBQztJQUNGLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLDhCQUE4QixFQUFFLENBQUM7SUFDakUsT0FBTyxJQUFJLENBQUM7QUFDZCxDQUFDLENBQUEsQ0FBQztBQXZCVyxRQUFBLGdCQUFnQixvQkF1QjNCO0FBRUssTUFBTSxjQUFjLEdBQUcsQ0FBTyxNQUFjLEVBQUUsWUFBaUIsRUFBRSxFQUFFO0lBQ3hFLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxxQkFBcUIsQ0FBQyxDQUFDO0lBQzlDLE1BQU0sQ0FBQyxjQUFjLEVBQUUsZUFBZSxDQUFDLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDO1FBQzFELFlBQWUsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsWUFBWSxFQUFFLENBQUM7UUFDM0MseUJBQW9CLENBQUMsSUFBSSxDQUFDLEVBQUUsWUFBWSxFQUFFLE1BQU0sRUFBRSxDQUFDO0tBQ3BELENBQUMsQ0FBQztJQUNILElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDekMsSUFBSSxDQUFDLGNBQWMsSUFBSSxjQUFjLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUNoRCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxDQUFDO1FBQ3hELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLENBQUMsZUFBZSxJQUFJLGVBQWUsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1FBQ25ELE1BQU0sU0FBUyxHQUFHLElBQUkseUJBQW9CLENBQUM7WUFDekMsWUFBWTtZQUNaLE1BQU07WUFDTixLQUFLLEVBQUUsSUFBSTtTQUNaLENBQUMsQ0FBQztRQUNILE9BQU8sQ0FBQyxPQUFPLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxDQUFDLENBQUM7UUFDbEMsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsMEJBQTBCLEVBQUUsQ0FBQztRQUM3RCxPQUFPLElBQUksQ0FBQztLQUNiO1NBQU07UUFDTCxNQUFNLHlCQUFvQixDQUFDLGdCQUFnQixDQUN6QyxFQUFFLE1BQU0sRUFBRSxZQUFZLEVBQUUsRUFDeEIsRUFBRSxJQUFJLEVBQUUsRUFBRSxLQUFLLEVBQUUsQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FDL0MsQ0FBQztRQUNGLElBQUksQ0FBQyxlQUFlLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxLQUFLLEtBQUssRUFBRTtZQUN2QyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSw0QkFBNEIsRUFBRSxDQUFDO1NBQ2hFO2FBQU07WUFDTCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSwwQkFBMEIsRUFBRSxDQUFDO1NBQzlEO1FBQ0QsT0FBTyxJQUFJLENBQUM7S0FDYjtBQUNILENBQUMsQ0FBQSxDQUFDO0FBaENXLFFBQUEsY0FBYyxrQkFnQ3pCO0FBRUssTUFBTSxNQUFNLEdBQUcsQ0FBTyxNQUFjLEVBQUUsWUFBaUIsRUFBRSxJQUFTLEVBQUUsRUFBRTtJQUMzRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUscUJBQXFCLENBQUMsQ0FBQztJQUM5QyxNQUFNLGVBQWUsR0FBRyxNQUFNLFlBQWUsQ0FBQyxJQUFJLENBQUM7UUFDakQsT0FBTyxFQUFFLE1BQU07UUFDZixHQUFHLEVBQUUsWUFBWTtRQUNqQixNQUFNLEVBQUUsUUFBUTtLQUNqQixDQUFDLENBQUM7SUFDSCxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBQ3pDLElBQUksQ0FBQyxlQUFlLElBQUksZUFBZSxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7UUFDbkQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsc0JBQXNCLEVBQUUsQ0FBQztRQUN4RCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsTUFBTSxjQUFjLEdBQUcsSUFBSSxDQUFDO0lBQzVCLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDZixjQUFjLENBQUMsR0FBRyxDQUFDLENBQU8sVUFBVSxFQUFFLEVBQUU7UUFDdEMsTUFBTSxDQUFDLFlBQVksRUFBRSxZQUFZLENBQUMsR0FBRyxNQUFNLE9BQU8sQ0FBQyxHQUFHLENBQUM7WUFDckQsYUFBUSxDQUFDLElBQUksQ0FBQztnQkFDWixPQUFPLEVBQUUsTUFBTTtnQkFDZixHQUFHLEVBQUUsVUFBVSxDQUFDLEtBQUs7YUFDdEIsQ0FBQztZQUNGLFlBQWUsQ0FBQyxJQUFJLENBQUM7Z0JBQ25CLE9BQU8sRUFBRSxNQUFNO2dCQUNmLE1BQU0sRUFBRSxRQUFRO2dCQUNoQixHQUFHLEVBQUUsQ0FBQyxFQUFFLEdBQUcsRUFBRSxFQUFFLEdBQUcsRUFBRSxZQUFZLEVBQUUsRUFBRSxFQUFFLEVBQUUsR0FBRyxFQUFFLEVBQUUsR0FBRyxFQUFFLFlBQVksRUFBRSxFQUFFLENBQUM7Z0JBQ3JFLGNBQWMsRUFBRTtvQkFDZCxVQUFVLEVBQUUsRUFBRSxLQUFLLEVBQUUsVUFBVSxDQUFDLEtBQUssRUFBRTtpQkFDeEM7YUFDRixDQUFDO1NBQ0gsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLFlBQVksSUFBSSxZQUFZLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtZQUM3QyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSx5QkFBeUIsRUFBRSxDQUFDO1lBQzNELE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFDRCxJQUFJLFlBQVksSUFBSSxZQUFZLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtZQUM1QyxJQUFJLEdBQUc7Z0JBQ0wsS0FBSyxFQUFFLElBQUk7Z0JBQ1gsT0FBTyxFQUFFLDBDQUEwQzthQUNwRCxDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUNELE9BQU8sSUFBSSxDQUFDO0lBQ2QsQ0FBQyxDQUFBLENBQUMsQ0FDSCxDQUFDO0lBRUYsSUFBSSxJQUFJLENBQUMsS0FBSyxFQUFFO1FBQ2QsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FDZixjQUFjLENBQUMsR0FBRyxDQUFDLENBQU8sVUFBVSxFQUFFLEVBQUU7UUFDdEMsTUFBTSxZQUFlLENBQUMsZ0JBQWdCLENBQ3BDLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxZQUFZLEVBQUUsRUFDN0IsRUFBRSxLQUFLLEVBQUUsRUFBRSxjQUFjLEVBQUUsRUFBRSxLQUFLLEVBQUUsVUFBVSxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsQ0FDM0QsQ0FBQztJQUNKLENBQUMsQ0FBQSxDQUFDLENBQ0gsQ0FBQztJQUVGLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLHdCQUF3QixFQUFFLENBQUM7SUFDM0QsT0FBTyxJQUFJLENBQUM7QUFDZCxDQUFDLENBQUEsQ0FBQztBQTVEVyxRQUFBLE1BQU0sVUE0RGpCO0FBRUssTUFBTSxTQUFTLEdBQUcsQ0FDdkIsTUFBYyxFQUNkLFlBQWlCLEVBQ2pCLEtBQVUsRUFDVixFQUFFO0lBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLHFCQUFxQixDQUFDLENBQUM7SUFDOUMsTUFBTSxlQUFlLEdBQUcsTUFBTSxZQUFlLENBQUMsSUFBSSxDQUFDO1FBQ2pELE9BQU8sRUFBRSxNQUFNO1FBQ2YsR0FBRyxFQUFFLFlBQVk7UUFDakIsTUFBTSxFQUFFLFFBQVE7UUFDaEIsY0FBYyxFQUFFO1lBQ2QsVUFBVSxFQUFFLEVBQUUsS0FBSyxFQUFFO1NBQ3RCO0tBQ0YsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQztJQUN6QyxJQUFJLENBQUMsZUFBZSxJQUFJLGVBQWUsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1FBQ25ELElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLGVBQWUsRUFBRSxDQUFDO1FBQ2pELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxJQUFJLElBQUksQ0FBQyxLQUFLLEVBQUU7UUFDZCxPQUFPLElBQUksQ0FBQztLQUNiO0lBRUQsTUFBTSxZQUFlLENBQUMsZ0JBQWdCLENBQ3BDLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxZQUFZLEVBQUUsRUFDN0IsRUFBRSxLQUFLLEVBQUUsRUFBRSxjQUFjLEVBQUUsRUFBRSxLQUFLLEVBQUUsRUFBRSxFQUFFLENBQ3pDLENBQUM7SUFFRixJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSwyQkFBMkIsRUFBRSxDQUFDO0lBQzlELE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUEvQlcsUUFBQSxTQUFTLGFBK0JwQjtBQUVLLE1BQU0saUJBQWlCLEdBQUcsQ0FBTyxLQUFVLEVBQUUsRUFBRTtJQUNwRCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsNEJBQTRCLENBQUMsQ0FBQztJQUVyRCxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDbkQsSUFBSSxDQUFDLEtBQUssQ0FBQyxZQUFZLEVBQUU7UUFDdkIsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsMkJBQTJCLEVBQUUsSUFBSSxFQUFFLEVBQUUsRUFBRSxDQUFDO1FBQ3ZFLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxNQUFNLFFBQVEsR0FBRyxJQUFBLHlDQUE0QixFQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3JELElBQUksY0FBYyxHQUFHLE1BQU0sWUFBZSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUV0RSxJQUFJLENBQUMsY0FBYyxJQUFJLGNBQWMsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1FBQ2pELElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLHNCQUFzQixFQUFFLElBQUksRUFBRSxFQUFFLEVBQUUsQ0FBQztRQUNsRSxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsa0JBQWtCO1FBQzNCLElBQUksRUFBRSxjQUFjLENBQUMsQ0FBQyxDQUFDO0tBQ3hCLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBdEJXLFFBQUEsaUJBQWlCLHFCQXNCNUIifQ==