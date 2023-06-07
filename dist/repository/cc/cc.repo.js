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
exports.getUserCollection = exports.likeCollection = exports.deleteCollection = exports.editCollection = exports.getCollectionDetails = exports.getAllUsersCollection = exports.getMyCollection = exports.uploadProfilePromise = exports.createCollection = void 0;
const logger_1 = require("../../config/logger");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2MucmVwby5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInJlcG9zaXRvcnkvY2MvY2MucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQSxnREFBb0Q7QUFDcEQsd0RBQTZDO0FBQzdDLDREQUF5QztBQUN6QyxrRkFBK0Q7QUFDL0QseURBS2tDO0FBQ2xDLDRDQUFvQjtBQUNwQixtREFBZ0Q7QUFFaEQsaURBQW9FO0FBR3BFLE1BQU0sV0FBVyxHQUFHLElBQUksaUJBQU8sQ0FBQztJQUM5QixTQUFTLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxVQUFVO0lBQ2pDLFdBQVcsRUFBRTtRQUNYLFlBQVksRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLG1CQUFtQjtRQUM3QyxXQUFXLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxrQkFBa0I7S0FDNUM7Q0FDRixDQUFDLENBQUM7QUFFSCxNQUFNLGFBQWEsR0FBRyxXQUFXLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUM7QUFFN0QsTUFBTSxnQkFBZ0IsR0FBRyxDQUFPLEVBQVUsRUFBRSxJQUFTLEVBQUUsRUFBRTtJQUM5RCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUVoRCxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBRXpDLE1BQU0sSUFBQSw4QkFBaUIsRUFBQyxJQUFJLENBQUMsQ0FBQztJQUM5QixJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSwrQkFBK0IsRUFBRSxDQUFDO0lBQ2xFLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFSVyxRQUFBLGdCQUFnQixvQkFRM0I7QUFFSyxNQUFNLG9CQUFvQixHQUFHLENBQU8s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