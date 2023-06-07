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
exports.getUserCollection = exports.likeCollection = exports.deleteCollection = exports.editCollection = exports.getCollectionDetails = exports.getAllUsersCollection = exports.getMyCollection1 = exports.uploadProfilePromise = exports.createCollection = void 0;
const logger_1 = require("../../config/logger");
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5yZXBvLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicmVwb3NpdG9yeS9jb2xsZWN0aW9uL2NvbGxlY3Rpb24ucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQSxnREFBb0Q7QUFDcEQsd0RBQXFDO0FBQ3JDLHdFQUFxRDtBQUNyRCw0REFBeUM7QUFDekMsb0VBQWlEO0FBQ2pELGtGQUErRDtBQUMvRCx5RUFLMEM7QUFDMUMsNENBQW9CO0FBQ3BCLG1EQUFnRDtBQUVoRCxpREFBb0U7QUFHcEUsTUFBTSxXQUFXLEdBQUcsSUFBSSxpQkFBTyxDQUFDO0lBQzlCLFNBQVMsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLFVBQVU7SUFDakMsV0FBVyxFQUFFO1FBQ1gsWUFBWSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsbUJBQW1CO1FBQzdDLFdBQVcsRUFBRSxPQUFPLENBQUMsR0FBRyxDQUFDLGtCQUFrQjtLQUM1QztDQUNGLENBQUMsQ0FBQztBQUVILE1BQU0sYUFBYSxHQUFHLFdBQVcsQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLENBQUMsQ0FBQztBQUU3RCxNQUFNLGdCQUFnQixHQUFHLENBQU8sRUFBVSxFQUFFLElBQVMsRUFBRSxJQUFTLEVBQUUsRUFBRTtJQUN6RSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUVoRCxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBRXpDLElBQUksQ0FBQyxJQUFJLENBQUMsS0FBSyxJQUFJLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUMvQyxJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFBRSxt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