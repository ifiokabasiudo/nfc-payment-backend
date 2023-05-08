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
exports.pipelineNftHistory = exports.pipelineForBidList = exports.getMyAllBids = exports.browseByBookmarkedNFT = exports.getSellerOtherArtworks = exports.getBidHistory = exports.getAuctionDetails = exports.getArtWorkDetails = exports.getAllArtWork = exports.getTrendingArtWork = exports.getAllWithoutUserIdArtWork = exports.browseByCollection = exports.purchaseArtWork = exports.rejectBid = exports.transferOwnership = exports.bidAccepted = exports.getNFTHistory = exports.getOwnersHistory = exports.bookmarkNFT = exports.likeNFT = exports.uploadToIPFS = exports.getMyAllArtWork = exports.burnNFT = exports.stopArtWorkSale = exports.editArtWork = exports.addArtWork = void 0;
const logger_1 = require("../../config/logger");
const nft_1 = __importDefault(require("../../model/nft"));
const web3_1 = require("../../service/web3/web3");
const web3_eth_1 = require("../../service/web3/web3_eth");
const bid_1 = __importDefault(require("../../model/bid"));
const nftOwnersHistory_1 = __importDefault(require("../../model/nftOwnersHistory"));
const nftHistory_1 = __importDefault(require("../../model/nftHistory"));
const nftBookmarks_1 = __importDefault(require("../../model/nftBookmarks"));
const auction_1 = __importDefault(require("../../model/auction"));
const ipfs_1 = __importDefault(require("../../constant/ipfs"));
const nft_service_1 = require("../../service/nft.service");
const utility_1 = require("../../utils/utility");
const moment_timezone_1 = __importDefault(require("moment-timezone"));
const nftLikes_1 = __importDefault(require("../../model/nftLikes"));
const nftBookmarks_2 = __importDefault(require("../../model/nftBookmarks"));
const user_1 = __importDefault(require("../../model/user"));
const nftOwnersHistory_2 = __importDefault(require("../../model/nftOwnersHistory"));
const collection_1 = __importDefault(require("../../model/collection"));
const ownerHistory_service_1 = require("../../service/ownerHistory.service");
const bid_service_1 = require("../../service/bid.service");
const category_1 = __importDefault(require("../../model/category"));
const addArtWork = (_id, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> addArtWork()`);
    let inputJSON = {};
    let auctionJson = {};
    let data = { error: false, message: "" };
    if (!body.mintResponse) {
        data = {
            error: true,
            message: "Mint Response is Required",
        };
        return data;
    }
    if (!body.metaData) {
        data = {
            error: true,
            message: "NFT must have meta data",
        };
        return data;
    }
    if (!Number(body.nftCategory)) {
        if (body.nftCategory != 0) {
            data = {
                error: true,
                message: "NFT must have Category ID (Number)",
            };
            return data;
        }
    }
    if (Number(body.mintNft) !== 0 && Number(body.mintNft) !== 1) {
        data = { error: true, message: "Mint nft field is required" };
        return data;
    }
    const cat = yield category_1.default.find({});
    if (!cat[0].category[body.nftCategory]) {
        data = {
            error: true,
            message: "Category Does Not exist",
        };
        return data;
    }
    inputJSON = Object.assign(Object.assign({}, inputJSON), { ownerId: _id, creatorId: _id, ownerAddress: JSON.parse(body.mintResponse).from, creatorAddress: JSON.parse(body.mintResponse).from, nftCategory: body.nftCategory, mintResponse: JSON.parse(body.mintResponse), contractType: body.contractType, totalSaleQuantity: 1, metadataUrl: "http://ipfs.io/ipfs/" + body.metaData, mintNft: Number(body.mintNft) });
    if (Number(body.mintNft) === 0) {
        inputJSON = Object.assign(Object.assign({}, inputJSON), { contractAddress: web3_eth_1.ethContract });
    }
    if (Number(body.mintNft) === 1) {
        inputJSON = Object.assign(Object.assign({}, inputJSON), { contractAddress: web3_1.polygonContract });
    }
    if (!["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(body.formOfSale)) {
        data = { error: true, message: "Form of sale is not valid" };
        return data;
    }
    inputJSON = Object.assign(Object.assign({}, inputJSON), { formOfSale: body.formOfSale });
    if (body.formOfSale === "AUCTION") {
        if (new Date(Number(body.auctionEndHours)).getTime() <= new Date().getTime()) {
            data = { error: true, message: "Auction End Hour is not valid" };
            return data;
        }
        const difference = new Date(Number(body.auctionEndHours)).getTime() - new Date().getTime();
        //const difference = endDate - today;
        const hours = parseInt((difference / (1000 * 60 * 60) % 24).toString());
        console.log(hours);
        if (!Number(body.auctionEndHours) ||
            hours <= 0 || hours >= 168) {
            data = { error: true, message: "Valid Auction end time is requied" };
            return data;
        }
        if (!Number(body.auctionStartPrice) ||
            Number(body.auctionStartPrice) <= 0) {
            data = { error: true, message: "Auction Start price is requied" };
            return data;
        }
        if (!Number(body.fixedPrice) || Number(body.fixedPrice) <= 0) {
            data = { error: true, message: "Buy Now Price is requied" };
            return data;
        }
        inputJSON = Object.assign(Object.assign({}, inputJSON), { fixedPrice: Number(body.fixedPrice) });
        auctionJson = {
            ownerId: _id,
            auctionEndHours: Number(body.auctionEndHours),
            auctionStartPrice: body.auctionStartPrice,
        };
    }
    if (body.formOfSale === "FIXEDPRICE") {
        if (!Number(body.fixedPrice) || Number(body.fixedPrice) <= 0) {
            data = { error: true, message: "Sale Price is requied" };
            return data;
        }
        inputJSON = Object.assign(Object.assign({}, inputJSON), { fixedPrice: Number(body.fixedPrice) });
    }
    if (body.formOfSale !== "NOT_FOR_SALE") {
        if (Number(body.saleCoin) !== 0 && Number(body.saleCoin) !== 1) {
            data = { error: true, message: "Sale Coin type is required" };
            return data;
        }
        inputJSON = Object.assign(Object.assign({}, inputJSON), { saleCoin: Number(body.saleCoin) });
    }
    //console.log(typeof Royalty(body.royalty) === "object")
    if (body.royalty) {
        let royalty;
        try {
            royalty = JSON.parse(body.royalty);
        }
        catch (error) {
            data = { error: true, message: "Invalid Royalty" };
            return data;
        }
        if (royalty.length == undefined) {
            data = { error: true, message: "Invalid Royalty" };
            return data;
        }
        if (royalty && royalty.length > 0) {
            let fixedPercentage = 100;
            for (let i = 0; i < royalty.length; i++) {
                if (royalty[i].percentage == undefined || royalty[i].walletAddress == undefined) {
                    data = { error: true, message: "Invalid Royalty" };
                    return data;
                }
                fixedPercentage = fixedPercentage - royalty[i].percentage;
                if (fixedPercentage < 0) {
                    data = { error: true, message: "Royalty percentage must be under 100%" };
                    return data;
                }
            }
            inputJSON = Object.assign(Object.assign({}, inputJSON), { royalty });
        }
    }
    try {
        yield (0, nft_service_1.addNFTService)(inputJSON, body.metaData, auctionJson);
    }
    catch (error) {
        if (error.name == "TypeError") {
            data = {
                error: true,
                message: "Invalid Mint Response",
            };
        }
        else {
            data = {
                error: true,
                message: error.message,
            };
        }
        return data;
    }
    data = {
        error: false,
        message: "Artwork added successfully. NFT token will be issued soon.",
    };
    return data;
});
exports.addArtWork = addArtWork;
const editArtWork = (ownerId, nftId, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editArtWork()`);
    const artWorkData = yield nft_1.default.find({
        ownerId: ownerId,
        _id: nftId,
        formOfSale: "NOT_FOR_SALE",
    });
    let inputJSON = {};
    let auctionJson = {};
    let data = { error: false, message: "" };
    if (!artWorkData || artWorkData.length <= 0) {
        data = {
            error: true,
            message: "NFT cannot be edited",
        };
        return data;
    }
    if (!["AUCTION", "FIXEDPRICE"].includes(body.formOfSale)) {
        data = { error: true, message: "Form of sale is not valid" };
        return data;
    }
    inputJSON = Object.assign(Object.assign({}, inputJSON), { formOfSale: body.formOfSale });
    if (body.formOfSale === "AUCTION") {
        if (!Number(body.auctionEndHours) ||
            Number(body.auctionEndHours) <= 0) {
            data = { error: true, message: "Auction End Hours is requied" };
            return data;
        }
        if (!Number(body.auctionStartPrice) ||
            Number(body.auctionStartPrice) <= 0) {
            data = { error: true, message: "Auction Start price is requied" };
            return data;
        }
        inputJSON = Object.assign(Object.assign({}, inputJSON), { fixedPrice: Number(body.fixedPrice) });
        auctionJson = {
            ownerId: ownerId,
            auctionEndHours: Number(body.auctionEndHours),
            auctionStartPrice: body.auctionStartPrice,
        };
    }
    if (Number(body.saleCoin) !== 0 && Number(body.saleCoin) !== 1) {
        data = { error: true, message: "Sale Coin is requied" };
        return data;
    }
    inputJSON = Object.assign(Object.assign({}, inputJSON), { saleCoin: body.saleCoin });
    if (body.formOfSale === "FIXEDPRICE") {
        if (!Number(body.fixedPrice) || Number(body.fixedPrice) <= 0) {
            data = { error: true, message: "Sale Price is requied" };
            return data;
        }
        inputJSON = Object.assign(Object.assign({}, inputJSON), { fixedPrice: body.fixedPrice });
    }
    if (body.formOfSale === "AUCTION") {
        auctionJson = Object.assign(Object.assign({}, auctionJson), { nftId });
    }
    if (artWorkData[0].contractType === "ERC1155") {
        if (body.formOfSale === "AUCTION") {
            data = { error: true, message: "Form of sale auction is not valid" };
            return data;
        }
        if (Number(body.saleQuantity) <= 0 || !body.saleQuantity) {
            data = { error: true, message: "Sale quantity required" };
            return data;
        }
        if (Number(body.saleQuantity) > Number(artWorkData[0].saleQuantity)) {
            data = {
                error: true,
                message: "Sale quantity must be less than or equals to available quantity",
            };
            return data;
        }
        if (Number(body.saleQuantity) === Number(artWorkData[0].saleQuantity) &&
            Number(body.saleCoin) === Number(artWorkData[0].saleCoin)) {
            yield nft_1.default.findOneAndUpdate({ nftId }, inputJSON);
            Promise.resolve((0, nft_service_1.addToHistory)({
                userId: ownerId,
                nftId,
                typeOfEvent: body.formOfSale === "AUCTION" ? "PUT_ON_AUCTION" : body.formOfSale === "FIXEDPRICE" ? "PUT_ON_FIXEDSALE" : "MINTED",
                meta: {},
                timestamp: new Date()
            }));
            data = {
                error: false,
                message: "Artwork Updated successfully",
            };
            return data;
        }
        else {
            Promise.resolve((0, nft_service_1.addToHistory)({
                userId: ownerId,
                nftId,
                typeOfEvent: body.formOfSale === "AUCTION" ? "PUT_ON_AUCTION" : body.formOfSale === "FIXEDPRICE" ? "PUT_ON_FIXEDSALE" : "MINTED",
                meta: {},
                timestamp: new Date()
            }));
            yield nft_1.default.findOneAndUpdate({ _id: nftId }, { $inc: { saleQuantity: Number(Number(body.saleQuantity) * -1) } });
            data = {
                error: false,
                message: "Artwork Updated successfully",
            };
            return data;
        }
    }
    if (body.formOfSale === "AUCTION") {
        const auction = new auction_1.default(auctionJson);
        inputJSON = Object.assign(Object.assign({}, inputJSON), { auctionId: auction._id });
        yield auction.save();
    }
    Promise.resolve((0, nft_service_1.addToHistory)({
        userId: ownerId,
        nftId,
        typeOfEvent: body.formOfSale === "AUCTION" ? "PUT_ON_AUCTION" : body.formOfSale === "FIXEDPRICE" ? "PUT_ON_FIXEDSALE" : "MINTED",
        meta: {},
        timestamp: new Date()
    }));
    yield nft_1.default.findOneAndUpdate({ _id: nftId }, inputJSON);
    data = {
        error: false,
        message: "Artwork Updated successfully",
    };
    return data;
});
exports.editArtWork = editArtWork;
const stopArtWorkSale = (ownerId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> stopArtWorkSale()`);
    const artWorkExist = yield nft_1.default.find({ _id: nftId, ownerId, formOfSale: { $ne: "NOT_FOR_SALE" } });
    let data = { error: false, message: "" };
    if (!artWorkExist || artWorkExist.length <= 0) {
        data = {
            error: true,
            message: "Art work is Not on Sale",
        };
        return data;
    }
    if (artWorkExist[0].formOfSale === "AUCTION") {
        // ! Bidding exist do not update it
        const bidExist = yield bid_1.default.find({ nftId, status: "ALLOTED" || "REFUNDED" });
        if (bidExist && bidExist.length > 0) {
            data = {
                error: true,
                message: "This art work has bids",
            };
            return data;
        }
        yield auction_1.default.findOneAndUpdate({ ownerId, nftId, _id: artWorkExist[0].auctionId }, { $set: { auctionEnded: true } });
    }
    yield nft_1.default.findOneAndUpdate({ ownerId, _id: nftId }, { $set: { formOfSale: "NOT_FOR_SALE" } });
    Promise.resolve((0, nft_service_1.addToHistory)({
        userId: ownerId,
        nftId,
        typeOfEvent: "REMOVED_FROM_SALE",
        meta: {},
        timestamp: new Date()
    }));
    data = {
        error: false,
        message: "Art Work sale is stopped",
    };
    return data;
});
exports.stopArtWorkSale = stopArtWorkSale;
const burnNFT = (ownerId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> stopArtWorkSale()`);
    let ipfs = yield (0, ipfs_1.default)();
    const artWorkExist = yield nft_1.default.find({ _id: nftId, ownerId, formOfSale: "NOT_FOR_SALE" });
    let data = { error: false, message: "" };
    if (!artWorkExist || artWorkExist.length <= 0) {
        data = {
            error: true,
            message: "Art work cannot be deleted",
        };
        return data;
    }
    const res = yield nft_1.default.findOneAndUpdate({ ownerId, _id: nftId }, { $set: { status: "DELETED" } });
    const file = res.file.split('/')[4];
    const metadataUrl = res.metadataUrl.split('/')[4];
    console.log(metadataUrl);
    console.log(file);
    ipfs.pin.rm(metadataUrl).then((res) => {
        console.log(res);
    });
    ipfs.pin.rm(file).then((res) => {
        console.log(res);
    });
    yield (0, nft_service_1.addToHistory)({
        userId: artWorkExist[0].creatorId,
        nftId: artWorkExist[0].id,
        typeOfEvent: "BURNED",
        meta: {},
        timestamp: new Date()
    });
    data = {
        error: false,
        message: "NFT deleted Successfully",
    };
    return data;
});
exports.burnNFT = burnNFT;
const getMyAllArtWork = (id, query, options, created) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getMyAllArtWork`);
    let filter = {};
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    if (query.search) {
        console.log(query.search);
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    filter = Object.assign(Object.assign({}, filter), { userId: id });
    const pipeline = (0, nft_service_1.getMyAllArtCreationsPipeline)(filter, options, false, created);
    let artWorkList = yield nft_1.default.aggregate(pipeline).exec();
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    let data = {};
    let count = 0;
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.getMyAllArtCreationsPipeline)(filter, {}, true, created);
        const totalCount = yield nft_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        data = {
            error: false,
            message: "Users All ArtWork Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList,
            }
        };
        return data;
    }
    data = {
        error: false,
        message: "Users All ArtWork Fetched Successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: []
        }
    };
    return data;
});
exports.getMyAllArtWork = getMyAllArtWork;
const uploadToIPFS = (user_id, body, files) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> addArtWork()`);
    let inputJSON = {};
    let data = { error: false, message: "", data: null };
    if (!files || files.length <= 0) {
        data = { error: true, message: "No files Found", data: null };
        return data;
    }
    if (body.title && body.title.trim().length > 200) {
        data = {
            error: true,
            message: "Art work title length must be less than equals to 200 characters",
            data: null
        };
        return data;
    }
    if (body.description && body.description.trim().length > 2000) {
        data = {
            error: true,
            message: "Art work descriptions length must be less than equals to 2000 characters",
            data: null
        };
        return data;
    }
    let attributes = [];
    if (body.properties) {
        JSON.parse(body.properties).map((data) => {
            attributes.push({
                trait_type: data.key,
                value: data.value
            });
        });
    }
    inputJSON = Object.assign(Object.assign({}, inputJSON), { name: body.title, description: body.description, nftCategory: body.nftCategory, attributes: attributes });
    const result = yield (0, nft_service_1.uploadToIPFSService)(inputJSON, files);
    data = {
        error: false,
        message: "Upload Successful",
        data: { metaData: result }
    };
    return data;
});
exports.uploadToIPFS = uploadToIPFS;
const likeNFT = (userId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> likeArtWork()`);
    const [artWorkData, artWorkLiked] = yield Promise.all([
        nft_1.default.find({ _id: nftId }),
        nftLikes_1.default.find({ nftId, userId }),
    ]);
    let data = { error: false, message: "" };
    if (!artWorkData && artWorkData.length < 0) {
        data = { error: true, message: "Art Work not found" };
        return data;
    }
    if (!artWorkLiked || artWorkLiked.length <= 0) {
        const likeAdded = new nftLikes_1.default({
            nftId,
            userId,
            liked: true,
        });
        Promise.resolve(likeAdded.save());
        Promise.resolve((0, nft_service_1.addToHistory)({
            userId,
            nftId,
            typeOfEvent: "LIKED",
            meta: {},
            timestamp: new Date()
        }));
        data = { error: false, message: "Liked Added Successfully" };
        return data;
    }
    else {
        yield nftLikes_1.default.findOneAndUpdate({ userId, nftId }, { $set: { liked: !artWorkLiked[0].liked } });
        if (!artWorkLiked[0].liked === false) {
            Promise.resolve((0, nft_service_1.addToHistory)({
                userId,
                nftId,
                typeOfEvent: "UNLIKED",
                meta: {},
                timestamp: new Date()
            }));
            data = { error: false, message: "Liked removed Successfully" };
        }
        else {
            Promise.resolve((0, nft_service_1.addToHistory)({
                userId,
                nftId,
                typeOfEvent: "LIKED",
                meta: {},
                timestamp: new Date()
            }));
            data = { error: false, message: "Liked Added Successfully" };
        }
        return data;
    }
});
exports.likeNFT = likeNFT;
const bookmarkNFT = (userId, nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> bookmarkNFT()`);
    const [artWorkData, artWorkLiked] = yield Promise.all([
        nft_1.default.find({ _id: nftId }),
        nftBookmarks_2.default.find({ nftId, userId }),
    ]);
    let data = { error: false, message: "" };
    if (!artWorkData && artWorkData.length < 0) {
        data = { error: true, message: "NFT not found" };
        return data;
    }
    if (!artWorkLiked || artWorkLiked.length <= 0) {
        const likeAdded = new nftBookmarks_2.default({
            nftId,
            userId,
            bookmarked: true,
        });
        Promise.resolve(likeAdded.save());
        data = { error: false, message: "Bookmark Added Successfully" };
        return data;
    }
    else {
        yield nftBookmarks_2.default.findOneAndUpdate({ userId, nftId }, { $set: { bookmarked: !artWorkLiked[0].bookmarked } });
        if (!artWorkLiked[0].bookmarked === false) {
            data = { error: false, message: "Bookmark removed Successfully" };
        }
        else {
            data = { error: false, message: "Bookmark Added Successfully" };
        }
        return data;
    }
});
exports.bookmarkNFT = bookmarkNFT;
const getOwnersHistory = (nftId) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getOwnersHistory()`);
    const [artWorkData] = yield Promise.all([
        nft_1.default.find({ _id: nftId }),
    ]);
    //let data = { error: false, message: "" };
    if (!artWorkData && artWorkData.length < 0) {
        const data = { error: true, message: "NFT not found" };
        return data;
    }
    // let history = await ownerHistoryModel.find({nftId})
    // let history = await ownerHistoryModel.find({nftId})
    let history = yield nftOwnersHistory_1.default.aggregate([
        { $match: { nftId } },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$userId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "currentOwnerData"
            }
        },
        {
            $project: {
                userId: { $arrayElemAt: ["$currentOwnerData._id", 0] },
                fullName: { $arrayElemAt: ["$currentOwnerData.fullName", 0] },
                username: { $arrayElemAt: ["$currentOwnerData.username", 0] },
                avatar: { $arrayElemAt: ["$currentOwnerData.avatar", 0] },
                bio: { $arrayElemAt: ["$currentOwnerData.bio", 0] },
                coverImage: { $arrayElemAt: ["$currentOwnerData.coverImage", 0] },
            }
        }
    ]).exec();
    //console.log(history)
    const data = { error: false, data: history, message: "History Fetched Successfully" };
    return data;
});
exports.getOwnersHistory = getOwnersHistory;
const getNFTHistory = (nftId, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getNFTHistory()`);
    let pipeline = (0, exports.pipelineNftHistory)(nftId, options, false);
    let myBidsList = yield nftHistory_1.default.aggregate(pipeline);
    let count = 0;
    if (myBidsList && myBidsList.length > 0) {
        let countPipeline = (0, exports.pipelineNftHistory)(nftId, {}, true);
        const totalCount = yield nftHistory_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        let data = {
            message: "History Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: myBidsList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: myBidsList,
            }
        };
        return data;
    }
    let data = {
        message: "No History Found",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: myBidsList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getNFTHistory = getNFTHistory;
const bidAccepted = (userId, body, artWorkData) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> bidAccepted()`);
    let data = { error: false, message: "" };
    let artWorkSeller = [];
    if (!artWorkData.ownerId ||
        artWorkData.ownerId === null ||
        artWorkData.ownerId === undefined) {
        data = { error: true, message: "Art work must have an owner" };
        return data;
    }
    else {
        artWorkSeller = yield user_1.default.find({
            _id: artWorkData.ownerId,
        });
    }
    console.log("-------2------", artWorkSeller);
    const artWorkResell = yield nftOwnersHistory_2.default
        .find({
        nftId: body.nftId,
        userId: artWorkSeller[0].userId,
    })
        .sort({ createAt: -1 });
    console.log("-------3------", artWorkResell);
    const bid = yield bid_1.default.findOneAndUpdate({ status: "BID", nftId: artWorkData._id, auctionId: artWorkData.auctionId }, {
        $set: {
            status: "ALLOTED"
        },
    });
    yield (0, exports.transferOwnership)(userId, body, artWorkData, "WON_AUCTION", "AUCTION", bid.bidderAddress);
    data = { error: false, message: "Art work purchased successfully" };
    return data;
});
exports.bidAccepted = bidAccepted;
const transferOwnership = (userId, body, artWorkData, typeOfEvent, purchaseType, bidderAddress) => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all([
        nft_1.default.findOneAndUpdate({ _id: body.nftId }, {
            $set: {
                ownerId: userId,
                ownerAddress: bidderAddress ? bidderAddress : body.transactionHash.from,
                formOfSale: "NOT_FOR_SALE",
                saleCoin: null,
                fixedPrice: null,
            },
        }),
        Promise.resolve((0, nft_service_1.addToHistory)({
            userId: purchaseType == "EXTERNAL" ? artWorkData.ownerId : userId,
            nftId: body.nftId,
            typeOfEvent,
            meta: {},
            timestamp: new Date()
        })),
        (0, ownerHistory_service_1.addOwnerHistory)({
            userId,
            nftId: body.nftId,
            coin: artWorkData.saleCoin,
            price: purchaseType == "EXTERNAL" ? 0 : artWorkData.fixedPrice,
            creatorUserId: artWorkData.creatorId,
            sellerUserId: artWorkData.ownerId,
            transactionHash: body.transactionHash.transactionHash,
            currentOwnerAddress: body.transactionHash.from,
            purchaseType,
        }),
    ]);
});
exports.transferOwnership = transferOwnership;
const rejectBid = (userId, body, artWorkData) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> rejectBid()`);
    let data = { error: false, message: "" };
    console.log("----------1---------", artWorkData._id);
    // ? Check for current owner too
    if (!artWorkData.ownerId ||
        artWorkData.ownerId === null ||
        artWorkData.ownerId === undefined) {
        data = { error: true, message: "Art work must have an owner" };
        return data;
    }
    yield Promise.all([
        nft_1.default.findOneAndUpdate({ _id: body.nftId }, {
            $set: {
                formOfSale: "NOT_FOR_SALE",
            },
        }),
        bid_1.default.findOneAndUpdate({ status: "BID", nftId: artWorkData._id, auctionId: artWorkData.auctionId }, {
            $set: {
                status: "REJECTED"
            },
        }).catch(error => {
            console.log(error);
            console.log("Not Updated, Not Found");
        }).then((res) => {
            console.log("Previous Bid Updated", res);
            Promise.resolve((0, nft_service_1.addToHistory)({
                userId,
                nftId: body.nftId,
                typeOfEvent: "BID_REJECTED",
                meta: {},
                timestamp: new Date()
            }));
        })
    ]);
    data = { error: false, message: "Art work purchased successfully" };
    return data;
});
exports.rejectBid = rejectBid;
const purchaseArtWork = (userId, body, artWorkData) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> purchaseArtWork()`);
    let data = { error: false, message: "" };
    console.log("----------1---------", artWorkData._id);
    if (body.formOfSale === "FIXEDPRICE") {
        // ? Check for current owner too
        let artWorkSeller = [];
        if (!artWorkData.ownerId ||
            artWorkData.ownerId === null ||
            artWorkData.ownerId === undefined) {
            data = { error: true, message: "Art work must have an owner" };
            return data;
        }
        else {
            artWorkSeller = yield user_1.default.find({
                _id: artWorkData.ownerId,
            });
        }
        let totalPrice = Number(artWorkData.fixedPrice);
        console.log("-------2------", artWorkSeller);
        console.log("-------3------", totalPrice);
        const artWorkResell = yield nftOwnersHistory_2.default
            .find({
            nftId: body.nftId,
            userId: artWorkSeller[0].userId,
        })
            .sort({ createAt: -1 });
        console.log("-------4------", artWorkResell);
        yield (0, exports.transferOwnership)(userId, body, artWorkData, "PURCHASED", "FIXEDPRICE", null);
        data = { error: false, message: "Art work purchased successfully" };
        return data;
    }
    if (body.formOfSale === "AUCTION") {
        const makeaBidFunc = yield bidArtWork(artWorkData, userId, body);
        return makeaBidFunc;
    }
});
exports.purchaseArtWork = purchaseArtWork;
const bidArtWork = (nftData, userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> bidArtWork()`);
    let data = { error: false, message: "" };
    // ? Check art work is auction
    if (nftData.formOfSale !== "AUCTION") {
        data = { error: true, message: "Art is not for auction" };
        return data;
    }
    yield bid_1.default.findOneAndUpdate({ status: "BID", nftId: nftData._id, auctionId: nftData.auctionId }, {
        $set: {
            status: "REFUNDED"
        },
    }).catch(error => {
        console.log(error);
        console.log("Not Updated, Not Found");
    }).then((res) => {
        console.log("Previous Bid Updated", res);
    });
    // ? Add bid
    yield (0, bid_service_1.addBid)({
        bidderId: userId,
        nftId: body.nftId,
        saleCoin: nftData.saleCoin,
        bidAmount: body.bidAmount,
        auctionId: nftData.auctionId,
        transactionHash: body.transactionHash.hash,
        bidderAddress: body.transactionHash.from,
    });
    Promise.resolve((0, nft_service_1.addToHistory)({
        userId,
        nftId: body.nftId,
        typeOfEvent: "BIDDED_FOR",
        meta: {},
        timestamp: new Date()
    })),
        data = {
            error: false,
            message: "Bid added successfully",
        };
    return data;
});
const browseByCollection = (id, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    logger_1.logger.log(logger_1.level.info, `>> browseByCollection`);
    let filter = {};
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    if (query.search) {
        console.log(query.search);
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    filter = Object.assign(Object.assign({}, filter), { _id: id });
    const pipeline = (0, nft_service_1.browseByCollectionPipeline)(filter, options, false);
    let artWorkList = yield collection_1.default.aggregate(pipeline).exec();
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    let data = {};
    let count = 0;
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.browseByCollectionPipeline)(filter, {}, true);
        const totalCount = yield collection_1.default.aggregate(countPipeline);
        count = (_a = totalCount[0]) === null || _a === void 0 ? void 0 : _a.total;
        data = {
            error: false,
            message: "Users All ArtWork Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList,
            }
        };
        return data;
    }
    data = {
        error: false,
        message: "Users All ArtWork Fetched Successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: []
        }
    };
    return data;
});
exports.browseByCollection = browseByCollection;
const getAllWithoutUserIdArtWork = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getAllWithoutUserIdArtWork()`);
    let filter = {};
    console.log(query.sortBy);
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.search) {
        filter = Object.assign(Object.assign({}, filter), { search: query.search });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    if (query.nftCategory) {
        filter = Object.assign(Object.assign({}, filter), { nftCategory: query.nftCategory });
    }
    const pipeline = (0, nft_service_1.getAllArtWorkPipeline)(filter, options, false);
    let artWorkList = yield nft_1.default.aggregate(pipeline).exec();
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    if (query.sortBy === "deadline") {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: "AUCTION" });
    }
    if (query.sortBy === "POPULARITY") {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: "FIXEDPRICE" });
    }
    let count = 0;
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.getAllArtWorkPipeline)(filter, {}, true);
        const totalCount = yield nft_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        const data = {
            error: false,
            message: "All ArtWork Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList,
            }
        };
        return data;
    }
    const data = {
        error: false,
        message: "All ArtWork Fetched Successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getAllWithoutUserIdArtWork = getAllWithoutUserIdArtWork;
const getTrendingArtWork = (userId, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getAllWithoutUserIdArtWork()`);
    let filter = {};
    if (userId) {
        filter = Object.assign(Object.assign({}, filter), { userId });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    const pipeline = (0, nft_service_1.getTrendingArtWorkPipeline)(filter, options, false);
    let artWorkList = yield nft_1.default.aggregate(pipeline).exec();
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    let count = 0;
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.getTrendingArtWorkPipeline)(filter, {}, true);
        const totalCount = yield nft_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        const data = {
            error: false,
            message: "Trending Artworks Fetched Successfully",
            data: {
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList,
            }
        };
        return data;
    }
    const data = {
        error: false,
        message: "Trending Artworks Fetched Successfully",
        data: {
            count: count,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getTrendingArtWork = getTrendingArtWork;
const getAllArtWork = (userId, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getAllArtWork()`);
    let filter = {};
    if (query.search) {
        filter = Object.assign(Object.assign({}, filter), { search: query.search });
    }
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    if (query.nftCategory) {
        filter = Object.assign(Object.assign({}, filter), { nftCategory: query.nftCategory });
    }
    let count = 0;
    if (userId) {
        filter = Object.assign(Object.assign({}, filter), { userId: userId, auth: true });
    }
    if ((!userId || userId === undefined || userId === null)) {
        const data = {
            error: true,
            message: "Login is required",
        };
        return data;
    }
    const pipeline = (0, nft_service_1.getAllArtWorkPipeline)(filter, options, false);
    let artWorkList = yield nft_1.default.aggregate(pipeline).exec();
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.getAllArtWorkPipeline)(filter, {}, true);
        const totalCount = yield nft_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        const data = {
            error: false,
            message: "All ArtWork Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList
            }
        };
        return data;
    }
    const data = {
        error: false,
        message: "All ArtWork Fetched Successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getAllArtWork = getAllArtWork;
const getArtWorkDetails = (filter) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getArtWorkDetails()`);
    const pipeline = (0, nft_service_1.getArtWorkDetailsPipeline)(filter);
    let artWorkDetails = yield nft_1.default.aggregate(pipeline).exec();
    if (artWorkDetails && artWorkDetails.length > 0) {
        artWorkDetails = artWorkDetails.map((data) => {
            var _a;
            if (data.formOfSale === "AUCTION") {
                if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                    data.currentAuction.auctionEnded = true;
                }
                else {
                    data.currentAuction.auctionEnded = false;
                }
            }
            return data;
        });
        let artWorkData = Object.assign({}, artWorkDetails[0]);
        let highestBid = 0;
        if (artWorkDetails[0].formOfSale === "AUCTION") {
            let pipeline = (0, bid_service_1.highestBidPipeline)(filter._id);
            const currentBid = yield bid_1.default.aggregate(pipeline);
            if (currentBid && currentBid.length > 0) {
                highestBid = currentBid[0].sale_price;
            }
        }
        //artWorkData = { ...artWorkData, highestBid };
        /*    if (filter.userId) {
             const artWorkOwner = await nftModel.find({
               art_work_id: filter.art_work_id,
               $or: [
                 {
                   $and: [
                     { user_id: { $eq: filter.user_id } },
                     { current_owner_id: { $exists: false } },
                   ],
                 },
                 {
                   $and: [
                     { user_id: { $eq: filter.user_id } },
                     { current_owner_id: { $eq: filter.user_id } },
                   ],
                 },
                 {
                   $and: [
                     { user_id: { $ne: filter.user_id } },
                     { current_owner_id: { $eq: filter.user_id } },
                   ],
                 },
               ],
             });
             let isBidActive = await bidModel.find({ ...filter, is_deleted: false });
             let is_first_bid = true;
             if (isBidActive && isBidActive.length > 0) {
               is_first_bid = false;
             }
             artWorkData = { ...artWorkData, is_first_bid };
             if (artWorkOwner && artWorkOwner.length > 0) {
               artWorkData = { ...artWorkData, is_current_owner: true };
             } else {
               artWorkData = { ...artWorkData, is_current_owner: false };
             }
           } */
        const data = {
            error: false,
            message: "Art work details fetched succssfully",
            data: artWorkData,
        };
        return data;
    }
    const data = {
        error: true,
        message: "No Artwork found",
        data: "",
    };
    return data;
});
exports.getArtWorkDetails = getArtWorkDetails;
const getAuctionDetails = (filter) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getArtWorkDetails()`);
    let artWorkDetails = yield nft_1.default.find({ _id: filter._id, formOfSale: "AUCTION", status: "ACTIVE" });
    if (artWorkDetails && artWorkDetails.length > 0) {
        let auctionData = {};
        const auction = yield auction_1.default.find({ _id: artWorkDetails[0].auctionId });
        //console.log(auction)
        if (!auction || auction.length < 1) {
            const data = {
                error: true,
                message: "No Auction found",
                data: "",
            };
            return data;
        }
        let resp = [];
        for (let i = 0; i < auction.length; i++) {
            if (auction[i].auctionEndHours && !(0, moment_timezone_1.default)(new Date(auction[i].auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                auctionData = Object.assign(Object.assign({}, auctionData), { auctionEnded: true });
            }
            else {
                auctionData = Object.assign(Object.assign({}, auctionData), { auctionEnded: false });
            }
            auctionData = Object.assign(Object.assign({}, auctionData), { auctionId: auction[i]._id, auctionEndHour: auction[i].auctionEndHours, auctionStartPrice: auction[i].auctionStartPrice, currentOwnerId: artWorkDetails[i].ownerId, buyNowPrice: artWorkDetails[i].fixedPrice, createdAt: auction[i].createdAt });
            resp.push(auctionData);
        }
        const data = {
            error: false,
            message: "Auction details fetched succssfully",
            data: resp,
        };
        return data;
    }
    const data = {
        error: true,
        message: "No Auction found",
        data: "",
    };
    return data;
});
exports.getAuctionDetails = getAuctionDetails;
const getBidHistory = (filter, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getBidHistory()`);
    const pipeline = (0, nft_service_1.getBidHistoryPipeline)(filter, options, false);
    //let artWorkDetails = await nftModel.find({ _id: filter._id, formOfSale: "AUCTION", status: "ACTIVE" });
    let bidDetails = yield bid_1.default.aggregate(pipeline).exec();
    let count = 0;
    if (bidDetails && bidDetails.length > 0) {
        let countPipeline = (0, nft_service_1.getBidHistoryPipeline)(filter, {}, true);
        const totalCount = yield bid_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        const data = {
            error: false,
            message: "Bid History Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: bidDetails.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: bidDetails,
            }
        };
        return data;
    }
    const data = {
        error: false,
        message: "No Bid History",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: bidDetails.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getBidHistory = getBidHistory;
const getSellerOtherArtworks = (nftId) => __awaiter(void 0, void 0, void 0, function* () {
    let artWork = yield nft_1.default.findOne({ _id: nftId });
    const pipeline = (0, nft_service_1.getSellerOtherArtworkPipeline)(nftId, artWork.ownerId, 3);
    let similarArtWork = yield nft_1.default.aggregate(pipeline).exec();
    return similarArtWork;
});
exports.getSellerOtherArtworks = getSellerOtherArtworks;
const browseByBookmarkedNFT = (id, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    logger_1.logger.log(logger_1.level.info, `>> browseByBookmarkedNFT`);
    let filter = {};
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    if (query.formOfSale && ["AUCTION", "NOT_FOR_SALE", "FIXEDPRICE"].includes(query.formOfSale)) {
        filter = Object.assign(Object.assign({}, filter), { formOfSale: query.formOfSale });
    }
    if (query.search) {
        console.log(query.search);
        const search = (0, utility_1.regexSpecialChar)(query.search);
        filter = Object.assign(Object.assign({}, filter), { search });
    }
    filter = Object.assign(Object.assign({}, filter), { userId: id });
    const pipeline = (0, nft_service_1.browseByBookmarkPipeline)(filter, options, false);
    let artWorkList = yield nftBookmarks_1.default.aggregate(pipeline).exec();
    console.log(artWorkList.length);
    artWorkList = artWorkList.map((data) => {
        var _a;
        if (data.formOfSale === "AUCTION") {
            if (((_a = data.currentAuction) === null || _a === void 0 ? void 0 : _a.auctionEndHours) && !(0, moment_timezone_1.default)(new Date(data.currentAuction.auctionEndHours).toISOString()).isAfter((0, moment_timezone_1.default)(new Date().toISOString()))) {
                data.currentAuction.auctionEnded = true;
            }
            else {
                data.currentAuction.auctionEnded = false;
            }
        }
        return data;
    });
    let data = {};
    let count = 0;
    if (artWorkList && artWorkList.length > 0) {
        let countPipeline = (0, nft_service_1.browseByBookmarkPipeline)(filter, {}, true);
        const totalCount = yield nftBookmarks_1.default.aggregate(countPipeline);
        count = (_b = totalCount[0]) === null || _b === void 0 ? void 0 : _b.total;
        data = {
            error: false,
            message: "Users All Bookmarked NFT Fetched Successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: artWorkList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: artWorkList,
            }
        };
        return data;
    }
    data = {
        error: false,
        message: "Users All Bookmarked NFT Fetched Successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: artWorkList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: []
        }
    };
    return data;
});
exports.browseByBookmarkedNFT = browseByBookmarkedNFT;
const getMyAllBids = (userId, query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getMyAllBids()`);
    let search = "";
    if (query.search) {
        search = (0, utility_1.regexSpecialChar)(query.search);
    }
    let filter = {};
    if (query.sortBy) {
        filter = Object.assign(Object.assign({}, filter), { sortBy: query.sortBy });
    }
    if (query.orderBy) {
        filter = Object.assign(Object.assign({}, filter), { orderBy: query.orderBy });
    }
    let pipeline = (0, exports.pipelineForBidList)(userId, search, filter, options, false);
    let myBidsList = yield bid_1.default.aggregate(pipeline);
    let count = 0;
    if (myBidsList && myBidsList.length > 0) {
        let countPipeline = (0, exports.pipelineForBidList)(userId, search, filter, {}, true);
        const totalCount = yield bid_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        let data = {
            message: "All bids fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: myBidsList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: myBidsList,
            }
        };
        return data;
    }
    let data = {
        message: "All bids fetched successfully",
        data: {
            totalItems: 0, count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                ? Math.round(count / Number(query.limit)) + 1
                : Math.round(count / Number(query.limit)),
            currentItemCount: myBidsList.length,
            lastPage: count / Number(query.limit) <= Number(query.page),
            data: [],
        }
    };
    return data;
});
exports.getMyAllBids = getMyAllBids;
const pipelineForBidList = (userId, search, filter, extraParams, count) => {
    let pipeline = [];
    pipeline = [
        ...pipeline,
        { $match: { bidderId: userId } },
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
                                    { $eq: ["$userId", userId] },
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
                nftId: 1,
                saleCoin: 1,
                bidAmount: { $toDouble: "$bidAmount" },
                bidderId: 1,
                transactionHash: 1,
                status: 1,
                auctionEnded: 1,
                _id: 1,
                createdAt: 1, updatedAt: 1,
                nftData: {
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
        },
    ];
    if (search.trim().length > 0) {
        pipeline = [
            ...pipeline,
            {
                $match: {
                    $or: [
                        { "nftData.title": { $regex: search, $options: "i" } },
                    ],
                },
            },
        ];
    }
    if (filter.sortBy === "DATE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { updatedAt: Number(filter.orderBy) } }];
    }
    if (filter.sortBy === "PRICE") {
        if (!filter.orderBy || Number(filter.orderBy) === 0) {
            filter.orderBy = -1;
        }
        pipeline = [...pipeline, { $sort: { fixedPrice: Number(filter.orderBy) } }];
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
exports.pipelineForBidList = pipelineForBidList;
const pipelineNftHistory = (nftId, extraParams, count) => {
    let pipeline = [];
    pipeline = [
        { $match: { nftId } },
        {
            $lookup: {
                let: { "userObjId": { "$toObjectId": "$userId" } },
                from: "users",
                pipeline: [
                    { $match: { "$expr": { "$eq": ["$_id", "$$userObjId"] } } }
                ],
                as: "creator"
            }
        },
        {
            $project: {
                _id: 0,
                userId: 1,
                fullName: { $arrayElemAt: ["$creator.fullName", 0] },
                username: { $arrayElemAt: ["$creator.username", 0] },
                avatar: { $arrayElemAt: ["$creator.avatar", 0] },
                typeOfEvent: 1,
                meta: 1,
                timestamp: 1,
            }
        }
    ];
    pipeline = [...pipeline, { $sort: { timestamp: Number(-1) } }];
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
exports.pipelineNftHistory = pipelineNftHistory;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0LnJlcG8uanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyZXBvc2l0b3J5L25mdC9uZnQucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBQSxnREFBb0Q7QUFDcEQsMERBQTJFO0FBQzNFLGtEQUEwRDtBQUMxRCwwREFBMEQ7QUFDMUQsMERBQXVDO0FBQ3ZDLG9GQUE2RDtBQUM3RCx3RUFBZ0Q7QUFFaEQsNEVBQW9EO0FBQ3BELGtFQUE4QztBQUM5QywrREFBNEM7QUFDNUMsMkRBYW1DO0FBQ25DLGlEQUFvRTtBQUNwRSxzRUFBcUM7QUFDckMsb0VBQWlEO0FBQ2pELDRFQUF5RDtBQUN6RCw0REFBeUM7QUFDekMsb0ZBQThEO0FBQzlELHdFQUFxRDtBQUNyRCw2RUFBcUU7QUFDckUsMkRBQXVFO0FBRXZFLG9FQUFpRDtBQUsxQyxNQUFNLFVBQVUsR0FBRyxDQUN4QixHQUFXLEVBQ1gsSUFBYyxFQUNkLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsaUJBQWlCLENBQUMsQ0FBQztJQUMxQyxJQUFJLFNBQVMsR0FBRyxFQUFFLENBQUM7SUFDbkIsSUFBSSxXQUFXLEdBQUcsRUFBRSxDQUFDO0lBR3JCLElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFFekMsSUFBSSxDQUFDLElBQUksQ0FBQyxZQUFZLEVBQUU7UUFDdEIsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLElBQUk7WUFDWCxPQUFPLEVBQ0wsMkJBQTJCO1NBQzlCLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUViO0lBRUQsSUFBSSxDQUFDLElBQUksQ0FBQyxRQUFRLEVBQUU7UUFDbEIsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLElBQUk7WUFDWCxPQUFPLEVBQ0wseUJBQXlCO1NBQzVCLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBRUQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLEVBQUU7UUFDN0IsSUFBSSxJQUFJLENBQUMsV0FBVyxJQUFJLENBQUMsRUFBRTtZQUN6QixJQUFJLEdBQUc7Z0JBQ0wsS0FBSyxFQUFFLElBQUk7Z0JBQ1gsT0FBTyxFQUNMLG9DQUFvQzthQUN2QyxDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUM7U0FDYjtLQUVGO0lBR0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsRUFBRTtRQUM1RCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSw0QkFBNEIsRUFBRSxDQUFDO1FBQzlELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxNQUFNLEdBQUcsR0FBRyxNQUFNLGtCQUFhLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFBO0lBQ3hDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsRUFBRTtRQUN0QyxJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFDTCx5QkFBeUI7U0FDNUIsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFJRCxTQUFTLG1DQUNKLFNBQVMsS0FDWixPQUFPLEVBQUUsR0FBRyxFQUNaLFNBQVMsRUFBRSxHQUFHLEVBQ2QsWUFBWSxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLElBQUksRUFDaEQsY0FBYyxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLElBQUksRUFDbEQsV0FBVyxFQUFFLElBQUksQ0FBQyxXQUFXLEVBQzdCLFlBQVksRUFBRSxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsRUFDM0MsWUFBWSxFQUFFLElBQUksQ0FBQyxZQUFZLEVBQy9CLGlCQUFpQixFQUFFLENBQUMsRUFDcEIsV0FBVyxFQUFFLHNCQUFzQixHQUFHLElBQUksQ0FBQyxRQUFRLEVBQ25ELE9BQU8sRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUM5QixDQUFDO0lBQ0YsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsRUFBRTtRQUM5QixTQUFTLG1DQUFRLFNBQVMsS0FBRSxlQUFlLEVBQUUsc0JBQVcsR0FBRSxDQUFDO0tBQzVEO0lBQ0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsRUFBRTtRQUM5QixTQUFTLG1DQUFRLFNBQVMsS0FBRSxlQUFlLEVBQUUsc0JBQWUsR0FBRSxDQUFDO0tBQ2hFO0lBQ0QsSUFDRSxDQUFDLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxFQUNwRTtRQUNBLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLDJCQUEyQixFQUFFLENBQUM7UUFDN0QsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELFNBQVMsbUNBQVEsU0FBUyxLQUFFLFVBQVUsRUFBRSxJQUFJLENBQUMsVUFBVSxHQUFFLENBQUM7SUFFMUQsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtRQUVqQyxJQUFJLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxPQUFPLEVBQUUsSUFBSSxJQUFJLElBQUksRUFBRSxDQUFDLE9BQU8sRUFBRSxFQUFFO1lBQzVFLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLCtCQUErQixFQUFFLENBQUM7WUFDakUsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELE1BQU0sVUFBVSxHQUFHLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQyxPQUFPLEVBQUUsR0FBRyxJQUFJLElBQUksRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQzNGLHFDQUFxQztRQUNyQyxNQUFNLEtBQUssR0FBRyxRQUFRLENBQUMsQ0FBQyxVQUFVLEdBQUcsQ0FBQyxJQUFJLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLFFBQVEsRUFBRSxDQUFDLENBQUM7UUFFeEUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQTtRQUNsQixJQUNFLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUM7WUFDN0IsS0FBSyxJQUFJLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxFQUMxQjtZQUNBLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLG1DQUFtQyxFQUFFLENBQUM7WUFDckUsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELElBQ0UsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDO1lBQy9CLE1BQU0sQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsSUFBSSxDQUFDLEVBQ25DO1lBQ0EsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsZ0NBQWdDLEVBQUUsQ0FBQztZQUNsRSxPQUFPLElBQUksQ0FBQztTQUNiO1FBQ0QsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLEVBQUU7WUFDNUQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsMEJBQTBCLEVBQUUsQ0FBQztZQUM1RCxPQUFPLElBQUksQ0FBQztTQUNiO1FBRUQsU0FBUyxtQ0FDSixTQUFTLEtBQ1osVUFBVSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEdBQ3BDLENBQUM7UUFFRixXQUFXLEdBQUc7WUFDWixPQUFPLEVBQUUsR0FBRztZQUNaLGVBQWUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQztZQUM3QyxpQkFBaUIsRUFBRSxJQUFJLENBQUMsaUJBQWlCO1NBQzFDLENBQUE7S0FDRjtJQUVELElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxZQUFZLEVBQUU7UUFDcEMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLEVBQUU7WUFDNUQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsdUJBQXVCLEVBQUUsQ0FBQztZQUN6RCxPQUFPLElBQUksQ0FBQztTQUNiO1FBQ0QsU0FBUyxtQ0FBUSxTQUFTLEtBQUUsVUFBVSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEdBQUUsQ0FBQztLQUNuRTtJQUVELElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxjQUFjLEVBQUU7UUFDdEMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsRUFBRTtZQUM5RCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSw0QkFBNEIsRUFBRSxDQUFDO1lBQzlELE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFDRCxTQUFTLG1DQUFRLFNBQVMsS0FBRSxRQUFRLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsR0FBRSxDQUFDO0tBQy9EO0lBQ0Qsd0RBQXdEO0lBQ3hELElBQUksSUFBSSxDQUFDLE9BQU8sRUFBRTtRQUNoQixJQUFJLE9BQVksQ0FBQztRQUNqQixJQUFJO1lBQ0YsT0FBTyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1NBQ3BDO1FBQUMsT0FBTyxLQUFLLEVBQUU7WUFDZCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxpQkFBaUIsRUFBRSxDQUFDO1lBQ25ELE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFDRCxJQUFJLE9BQU8sQ0FBQyxNQUFNLElBQUksU0FBUyxFQUFFO1lBQy9CLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLGlCQUFpQixFQUFFLENBQUM7WUFDbkQsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELElBQUksT0FBTyxJQUFJLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1lBQ2pDLElBQUksZUFBZSxHQUFHLEdBQUcsQ0FBQztZQUMxQixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtnQkFDdkMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsVUFBVSxJQUFJLFNBQVMsSUFBSSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxJQUFJLFNBQVMsRUFBRTtvQkFDL0UsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsQ0FBQztvQkFDbkQsT0FBTyxJQUFJLENBQUM7aUJBQ2I7Z0JBQ0QsZUFBZSxHQUFHLGVBQWUsR0FBRyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDO2dCQUMxRCxJQUFJLGVBQWUsR0FBRyxDQUFDLEVBQUU7b0JBQ3ZCLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLHVDQUF1QyxFQUFFLENBQUM7b0JBQ3pFLE9BQU8sSUFBSSxDQUFDO2lCQUNiO2FBQ0Y7WUFFRCxTQUFTLG1DQUFRLFNBQVMsS0FBRSxPQUFPLEdBQUUsQ0FBQztTQUN2QztLQUNGO0lBRUQsSUFBSTtRQUNGLE1BQU0sSUFBQSwyQkFBYSxFQUFDLFNBQVMsRUFBRSxJQUFJLENBQUMsUUFBUSxFQUFFLFdBQVcsQ0FBQyxDQUFBO0tBRTNEO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZCxJQUFJLEtBQUssQ0FBQyxJQUFJLElBQUksV0FBVyxFQUFFO1lBQzdCLElBQUksR0FBRztnQkFDTCxLQUFLLEVBQUUsSUFBSTtnQkFDWCxPQUFPLEVBQUUsdUJBQXVCO2FBQ2pDLENBQUM7U0FDSDthQUFNO1lBQ0wsSUFBSSxHQUFHO2dCQUNMLEtBQUssRUFBRSxJQUFJO2dCQUNYLE9BQU8sRUFBRSxLQUFLLENBQUMsT0FBTzthQUN2QixDQUFDO1NBQ0g7UUFFRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBSUQsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsNERBQTREO0tBQ3RFLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBN01XLFFBQUEsVUFBVSxjQTZNckI7QUFFSyxNQUFNLFdBQVcsR0FBRyxDQUN6QixPQUFlLEVBQ2YsS0FBVSxFQUNWLElBQVMsRUFDVCxFQUFFO0lBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLGtCQUFrQixDQUFDLENBQUM7SUFFM0MsTUFBTSxXQUFXLEdBQUcsTUFBTSxhQUFRLENBQUMsSUFBSSxDQUFDO1FBQ3RDLE9BQU8sRUFBRSxPQUFPO1FBQ2hCLEdBQUcsRUFBRSxLQUFLO1FBQ1YsVUFBVSxFQUFFLGNBQWM7S0FDM0IsQ0FBQyxDQUFDO0lBRUgsSUFBSSxTQUFTLEdBQUcsRUFBRSxDQUFDO0lBQ25CLElBQUksV0FBVyxHQUFHLEVBQUUsQ0FBQztJQUVyQixJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBRXpDLElBQUksQ0FBQyxXQUFXLElBQUksV0FBVyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7UUFDM0MsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLElBQUk7WUFDWCxPQUFPLEVBQUUsc0JBQXNCO1NBQ2hDLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBRUQsSUFBSSxDQUFDLENBQUMsU0FBUyxFQUFFLFlBQVksQ0FBQyxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLEVBQUU7UUFDeEQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsMkJBQTJCLEVBQUUsQ0FBQztRQUM3RCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsU0FBUyxtQ0FDSixTQUFTLEtBQ1osVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVLEdBQzVCLENBQUM7SUFFRixJQUFJLElBQUksQ0FBQyxVQUFVLEtBQUssU0FBUyxFQUFFO1FBQ2pDLElBQ0UsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQztZQUM3QixNQUFNLENBQUMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxJQUFJLENBQUMsRUFDakM7WUFDQSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSw4QkFBOEIsRUFBRSxDQUFDO1lBQ2hFLE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFFRCxJQUNFLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxpQkFBaUIsQ0FBQztZQUMvQixNQUFNLENBQUMsSUFBSSxDQUFDLGlCQUFpQixDQUFDLElBQUksQ0FBQyxFQUNuQztZQUNBLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLGdDQUFnQyxFQUFFLENBQUM7WUFDbEUsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELFNBQVMsbUNBQ0osU0FBUyxLQUNaLFVBQVUsRUFBRSxNQUFNLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxHQUNwQyxDQUFDO1FBRUYsV0FBVyxHQUFHO1lBQ1osT0FBTyxFQUFFLE9BQU87WUFDaEIsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsZUFBZSxDQUFDO1lBQzdDLGlCQUFpQixFQUFFLElBQUksQ0FBQyxpQkFBaUI7U0FDMUMsQ0FBQTtLQUNGO0lBQ0QsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsRUFBRTtRQUM5RCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxDQUFDO1FBQ3hELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxTQUFTLG1DQUFRLFNBQVMsS0FBRSxRQUFRLEVBQUUsSUFBSSxDQUFDLFFBQVEsR0FBRSxDQUFDO0lBRXRELElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxZQUFZLEVBQUU7UUFDcEMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLEVBQUU7WUFDNUQsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsdUJBQXVCLEVBQUUsQ0FBQztZQUN6RCxPQUFPLElBQUksQ0FBQztTQUNiO1FBRUQsU0FBUyxtQ0FBUSxTQUFTLEtBQUUsVUFBVSxFQUFFLElBQUksQ0FBQyxVQUFVLEdBQUUsQ0FBQztLQUMzRDtJQUVELElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLEVBQUU7UUFDakMsV0FBVyxtQ0FDTixXQUFXLEtBQ2QsS0FBSyxHQUNOLENBQUM7S0FDSDtJQUVELElBQUksV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksS0FBSyxTQUFTLEVBQUU7UUFDN0MsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtZQUNqQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxtQ0FBbUMsRUFBRSxDQUFDO1lBQ3JFLE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFFRCxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFlBQVksRUFBRTtZQUN4RCxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSx3QkFBd0IsRUFBRSxDQUFDO1lBQzFELE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFFRCxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLEdBQUcsTUFBTSxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsRUFBRTtZQUNuRSxJQUFJLEdBQUc7Z0JBQ0wsS0FBSyxFQUFFLElBQUk7Z0JBQ1gsT0FBTyxFQUFFLGlFQUFpRTthQUMzRSxDQUFDO1lBQ0YsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELElBQ0UsTUFBTSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsS0FBSyxNQUFNLENBQUMsV0FBVyxDQUFDLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQztZQUNqRSxNQUFNLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLE1BQU0sQ0FBQyxXQUFXLENBQUMsQ0FBQyxDQUFDLENBQUMsUUFBUSxDQUFDLEVBQ3pEO1lBQ0EsTUFBTSxhQUFRLENBQUMsZ0JBQWdCLENBQUMsRUFBRSxLQUFLLEVBQUUsRUFBRSxTQUFTLENBQUMsQ0FBQztZQUN0RCxPQUFPLENBQUMsT0FBTyxDQUFDLElBQUEsMEJBQVksRUFBQztnQkFDM0IsTUFBTSxFQUFFLE9BQU87Z0JBQ2YsS0FBSztnQkFDTCxXQUFXLEVBQUUsSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLENBQUMsQ0FBQyxDQUFDLGdCQUFnQixDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsVUFBVSxLQUFLLFlBQVksQ0FBQyxDQUFDLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxDQUFDLFFBQVE7Z0JBQ2hJLElBQUksRUFBRSxFQUFFO2dCQUNSLFNBQVMsRUFBRSxJQUFJLElBQUksRUFBRTthQUN0QixDQUFDLENBQUMsQ0FBQztZQUNKLElBQUksR0FBRztnQkFDTCxLQUFLLEVBQUUsS0FBSztnQkFDWixPQUFPLEVBQUUsOEJBQThCO2FBQ3hDLENBQUM7WUFDRixPQUFPLElBQUksQ0FBQztTQUNiO2FBQU07WUFDTCxPQUFPLENBQUMsT0FBTyxDQUFDLElBQUEsMEJBQVksRUFBQztnQkFDM0IsTUFBTSxFQUFFLE9BQU87Z0JBQ2YsS0FBSztnQkFDTCxXQUFXLEVBQUUsSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLENBQUMsQ0FBQyxDQUFDLGdCQUFnQixDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsVUFBVSxLQUFLLFlBQVksQ0FBQyxDQUFDLENBQUMsa0JBQWtCLENBQUMsQ0FBQyxDQUFDLFFBQVE7Z0JBQ2hJLElBQUksRUFBRSxFQUFFO2dCQUNSLFNBQVMsRUFBRSxJQUFJLElBQUksRUFBRTthQUN0QixDQUFDLENBQUMsQ0FBQztZQUNKLE1BQU0sYUFBUSxDQUFDLGdCQUFnQixDQUM3QixFQUFFLEdBQUcsRUFBRSxLQUFLLEVBQUUsRUFDZCxFQUFFLElBQUksRUFBRSxFQUFFLFlBQVksRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FDbkUsQ0FBQztZQUNGLElBQUksR0FBRztnQkFDTCxLQUFLLEVBQUUsS0FBSztnQkFDWixPQUFPLEVBQUUsOEJBQThCO2FBQ3hDLENBQUM7WUFDRixPQUFPLElBQUksQ0FBQztTQUNiO0tBQ0Y7SUFFRCxJQUFJLElBQUksQ0FBQyxVQUFVLEtBQUssU0FBUyxFQUFFO1FBQ2pDLE1BQU0sT0FBTyxHQUFHLElBQUksaUJBQVksQ0FBQyxXQUFXLENBQUMsQ0FBQztRQUM5QyxTQUFTLG1DQUFRLFNBQVMsS0FBRSxTQUFTLEVBQUUsT0FBTyxDQUFDLEdBQUcsR0FBRSxDQUFBO1FBQ3BELE1BQU0sT0FBTyxDQUFDLElBQUksRUFBRSxDQUFDO0tBQ3RCO0lBQ0QsT0FBTyxDQUFDLE9BQU8sQ0FBQyxJQUFBLDBCQUFZLEVBQUM7UUFDM0IsTUFBTSxFQUFFLE9BQU87UUFDZixLQUFLO1FBQ0wsV0FBVyxFQUFFLElBQUksQ0FBQyxVQUFVLEtBQUssU0FBUyxDQUFDLENBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLFVBQVUsS0FBSyxZQUFZLENBQUMsQ0FBQyxDQUFDLGtCQUFrQixDQUFDLENBQUMsQ0FBQyxRQUFRO1FBQ2hJLElBQUksRUFBRSxFQUFFO1FBQ1IsU0FBUyxFQUFFLElBQUksSUFBSSxFQUFFO0tBQ3RCLENBQUMsQ0FBQyxDQUFDO0lBQ0osTUFBTSxhQUFRLENBQUMsZ0JBQWdCLENBQUMsRUFBRSxHQUFHLEVBQUUsS0FBSyxFQUFFLEVBQUUsU0FBUyxDQUFDLENBQUM7SUFDM0QsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsOEJBQThCO0tBQ3hDLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBL0pXLFFBQUEsV0FBVyxlQStKdEI7QUFFSyxNQUFNLGVBQWUsR0FBRyxDQUFPLE9BQWUsRUFBRSxLQUFVLEVBQUUsRUFBRTtJQUNuRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsc0JBQXNCLENBQUMsQ0FBQztJQUMvQyxNQUFNLFlBQVksR0FBRyxNQUFNLGFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxVQUFVLEVBQUUsRUFBRSxHQUFHLEVBQUUsY0FBYyxFQUFFLEVBQUUsQ0FBQyxDQUFDO0lBQ3ZHLElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDekMsSUFBSSxDQUFDLFlBQVksSUFBSSxZQUFZLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtRQUM3QyxJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFBRSx5QkFBeUI7U0FDbkMsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxJQUFJLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssU0FBUyxFQUFFO1FBQzVDLG1DQUFtQztRQUNuQyxNQUFNLFFBQVEsR0FBRyxNQUFNLGFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLFNBQVMsSUFBSSxVQUFVLEVBQUUsQ0FBQyxDQUFDO1FBQ2pGLElBQUksUUFBUSxJQUFJLFFBQVEsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1lBQ25DLElBQUksR0FBRztnQkFDTCxLQUFLLEVBQUUsSUFBSTtnQkFDWCxPQUFPLEVBQUUsd0JBQXdCO2FBQ2xDLENBQUM7WUFDRixPQUFPLElBQUksQ0FBQztTQUNiO1FBQ0QsTUFBTSxpQkFBWSxDQUFDLGdCQUFnQixDQUNqQyxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUUsR0FBRyxFQUFFLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxTQUFTLEVBQUUsRUFDbEQsRUFBRSxJQUFJLEVBQUUsRUFBRSxZQUFZLEVBQUUsSUFBSSxFQUFFLEVBQUUsQ0FDakMsQ0FBQztLQUNIO0lBQ0QsTUFBTSxhQUFRLENBQUMsZ0JBQWdCLENBQzdCLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxLQUFLLEVBQUUsRUFDdkIsRUFBRSxJQUFJLEVBQUUsRUFBRSxVQUFVLEVBQUUsY0FBYyxFQUFFLEVBQUUsQ0FDekMsQ0FBQztJQUNGLE9BQU8sQ0FBQyxPQUFPLENBQUMsSUFBQSwwQkFBWSxFQUFDO1FBQzNCLE1BQU0sRUFBRSxPQUFPO1FBQ2YsS0FBSztRQUNMLFdBQVcsRUFBRSxtQkFBbUI7UUFDaEMsSUFBSSxFQUFFLEVBQUU7UUFDUixTQUFTLEVBQUUsSUFBSSxJQUFJLEVBQUU7S0FDdEIsQ0FBQyxDQUFDLENBQUE7SUFDSCxJQUFJLEdBQUc7UUFDTCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSwwQkFBMEI7S0FDcEMsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUEzQ1csUUFBQSxlQUFlLG1CQTJDMUI7QUFHSyxNQUFNLE9BQU8sR0FBRyxDQUFPLE9BQWUsRUFBRSxLQUFVLEVBQUUsRUFBRTtJQUMzRCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsc0JBQXNCLENBQUMsQ0FBQztJQUMvQyxJQUFJLElBQUksR0FBRyxNQUFNLElBQUEsY0FBVSxHQUFFLENBQUM7SUFFOUIsTUFBTSxZQUFZLEdBQUcsTUFBTSxhQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFLGNBQWMsRUFBRSxDQUFDLENBQUM7SUFDOUYsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQztJQUN6QyxJQUFJLENBQUMsWUFBWSxJQUFJLFlBQVksQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1FBQzdDLElBQUksR0FBRztZQUNMLEtBQUssRUFBRSxJQUFJO1lBQ1gsT0FBTyxFQUFFLDRCQUE0QjtTQUN0QyxDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELE1BQU0sR0FBRyxHQUFHLE1BQU0sYUFBUSxDQUFDLGdCQUFnQixDQUN6QyxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsS0FBSyxFQUFFLEVBQ3ZCLEVBQUUsSUFBSSxFQUFFLEVBQUUsTUFBTSxFQUFFLFNBQVMsRUFBRSxFQUFFLENBQ2hDLENBQUM7SUFFRixNQUFNLElBQUksR0FBRyxHQUFHLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUNwQyxNQUFNLFdBQVcsR0FBRyxHQUFHLENBQUMsV0FBVyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUVsRCxPQUFPLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxDQUFBO0lBQ3hCLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUE7SUFFakIsSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsV0FBVyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7UUFDcEMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUNuQixDQUFDLENBQUMsQ0FBQztJQUNILElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO1FBQzdCLE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDbkIsQ0FBQyxDQUFDLENBQUM7SUFFSCxNQUFNLElBQUEsMEJBQVksRUFBQztRQUNqQixNQUFNLEVBQUUsWUFBWSxDQUFDLENBQUMsQ0FBQyxDQUFDLFNBQVM7UUFDakMsS0FBSyxFQUFFLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFO1FBQ3pCLFdBQVcsRUFBRSxRQUFRO1FBQ3JCLElBQUksRUFBRSxFQUFFO1FBQ1IsU0FBUyxFQUFFLElBQUksSUFBSSxFQUFFO0tBQ3RCLENBQUMsQ0FBQztJQUNILElBQUksR0FBRztRQUNMLEtBQUssRUFBRSxLQUFLO1FBQ1osT0FBTyxFQUFFLDBCQUEwQjtLQUNwQyxDQUFDO0lBQ0YsT0FBTyxJQUFJLENBQUM7QUFDZCxDQUFDLENBQUEsQ0FBQztBQTVDVyxRQUFBLE9BQU8sV0E0Q2xCO0FBRUssTUFBTSxlQUFlLEdBQUcsQ0FDN0IsRUFBVSxFQUNWLEtBQVUsRUFDVixPQUFZLEVBQ1osT0FBZ0IsRUFDaEIsRUFBRTtJQUNGLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxvQkFBb0IsQ0FBQyxDQUFDO0lBQzdDLElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQztJQUNoQixJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE9BQU8sRUFBRTtRQUNqQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRSxDQUFDO0tBQ2hEO0lBQ0QsSUFBSSxLQUFLLENBQUMsVUFBVSxJQUFJLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxFQUFFO1FBQzVGLE1BQU0sbUNBQVEsTUFBTSxLQUFFLFVBQVUsRUFBRSxLQUFLLENBQUMsVUFBVSxHQUFFLENBQUM7S0FDdEQ7SUFDRCxJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUE7UUFDekIsTUFBTSxNQUFNLEdBQUcsSUFBQSwwQkFBZ0IsRUFBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDOUMsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxHQUFFLENBQUM7S0FDaEM7SUFDRCxNQUFNLG1DQUFRLE1BQU0sS0FBRSxNQUFNLEVBQUUsRUFBRSxHQUFFLENBQUM7SUFFbkMsTUFBTSxRQUFRLEdBQUcsSUFBQSwwQ0FBNEIsRUFBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxPQUFPLENBQUMsQ0FBQztJQUMvRSxJQUFJLFdBQVcsR0FBRyxNQUFNLGFBQVEsQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7SUFDNUQsV0FBVyxHQUFHLFdBQVcsQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTs7UUFFckMsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtZQUNqQyxJQUNFLENBQUEsTUFBQSxJQUFJLENBQUMsY0FBYywwQ0FBRSxlQUFlLEtBQUksQ0FBQyxJQUFBLHlCQUFNLEVBQUMsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxJQUFBLHlCQUFNLEVBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxDQUFDLEVBQ3RKO2dCQUNBLElBQUksQ0FBQyxjQUFjLENBQUMsWUFBWSxHQUFHLElBQUksQ0FBQzthQUN6QztpQkFBTTtnQkFDTCxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxLQUFLLENBQUM7YUFDMUM7U0FDRjtRQUlELE9BQU8sSUFBSSxDQUFDO0lBQ2QsQ0FBQyxDQUFDLENBQUM7SUFDSCxJQUFJLElBQUksR0FBRyxFQUFFLENBQUM7SUFDZCxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7SUFDZCxJQUFJLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUN6QyxJQUFJLGFBQWEsR0FBRyxJQUFBLDBDQUE0QixFQUFDLE1BQU0sRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLE9BQU8sQ0FBQyxDQUFDO1FBQzVFLE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMzRCxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUU1QixJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsS0FBSztZQUNaLE9BQU8sRUFBRSx3Q0FBd0M7WUFDakQsSUFBSSxFQUFFO2dCQUNKLFVBQVUsRUFBRSxLQUFLO2dCQUNqQixLQUFLLEVBQUUsS0FBSztnQkFDWixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDaEMsVUFBVSxFQUNSLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7b0JBQ25FLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsQ0FBQztvQkFDN0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUM7Z0JBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO2dCQUNwQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQzNELElBQUksRUFBRSxXQUFXO2FBQ2xCO1NBQ0YsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLEdBQUc7UUFDTCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSx3Q0FBd0M7UUFDakQsSUFBSSxFQUFFO1lBQ0osVUFBVSxFQUFFLENBQUMsRUFBRSxLQUFLLEVBQUUsQ0FBQztZQUN2QixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO1lBQ3BDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBQ0YsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFyRlcsUUFBQSxlQUFlLG1CQXFGMUI7QUFFSyxNQUFNLFlBQVksR0FBRyxDQUMxQixPQUFlLEVBQ2YsSUFBaUIsRUFDakIsS0FBVSxFQUNWLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsaUJBQWlCLENBQUMsQ0FBQztJQUMxQyxJQUFJLFNBQVMsR0FBRyxFQUFFLENBQUM7SUFDbkIsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDO0lBR3JELElBQUksQ0FBQyxLQUFLLElBQUksS0FBSyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7UUFDL0IsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsZ0JBQWdCLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxDQUFDO1FBQzlELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxJQUFJLElBQUksQ0FBQyxLQUFLLElBQUksSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyxNQUFNLEdBQUcsR0FBRyxFQUFFO1FBQ2hELElBQUksR0FBRztZQUNMLEtBQUssRUFBRSxJQUFJO1lBQ1gsT0FBTyxFQUNMLGtFQUFrRTtZQUNwRSxJQUFJLEVBQUUsSUFBSTtTQUNYLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBRUQsSUFBSSxJQUFJLENBQUMsV0FBVyxJQUFJLElBQUksQ0FBQyxXQUFXLENBQUMsSUFBSSxFQUFFLENBQUMsTUFBTSxHQUFHLElBQUksRUFBRTtRQUM3RCxJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFDTCwwRUFBMEU7WUFDNUUsSUFBSSxFQUFFLElBQUk7U0FDWCxDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELElBQUksVUFBVSxHQUFHLEVBQUUsQ0FBQztJQUVwQixJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUU7UUFDbkIsSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7WUFDdkMsVUFBVSxDQUFDLElBQUksQ0FBQztnQkFDZCxVQUFVLEVBQUUsSUFBSSxDQUFDLEdBQUc7Z0JBQ3BCLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSzthQUNsQixDQUFDLENBQUM7UUFDTCxDQUFDLENBQUMsQ0FBQTtLQUNIO0lBRUQsU0FBUyxtQ0FDSixTQUFTLEtBQ1osSUFBSSxFQUFFLElBQUksQ0FBQyxLQUFLLEVBQ2hCLFdBQVcsRUFBRSxJQUFJLENBQUMsV0FBVyxFQUM3QixXQUFXLEVBQUUsSUFBSSxDQUFDLFdBQVcsRUFDN0IsVUFBVSxFQUFFLFVBQVUsR0FDdkIsQ0FBQztJQUVGLE1BQU0sTUFBTSxHQUFHLE1BQU0sSUFBQSxpQ0FBbUIsRUFBQyxTQUFTLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFFM0QsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsbUJBQW1CO1FBQzVCLElBQUksRUFBRSxFQUFFLFFBQVEsRUFBRSxNQUFNLEVBQUU7S0FDM0IsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUE5RFcsUUFBQSxZQUFZLGdCQThEdkI7QUFFSyxNQUFNLE9BQU8sR0FBRyxDQUFPLE1BQWMsRUFBRSxLQUFVLEVBQUUsRUFBRTtJQUMxRCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsa0JBQWtCLENBQUMsQ0FBQztJQUMzQyxNQUFNLENBQUMsV0FBVyxFQUFFLFlBQVksQ0FBQyxHQUFHLE1BQU0sT0FBTyxDQUFDLEdBQUcsQ0FBQztRQUNwRCxhQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLEtBQUssRUFBRSxDQUFDO1FBQzdCLGtCQUFhLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDO0tBQ3RDLENBQUMsQ0FBQztJQUNILElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDekMsSUFBSSxDQUFDLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUMxQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxDQUFDO1FBQ3RELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLENBQUMsWUFBWSxJQUFJLFlBQVksQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1FBQzdDLE1BQU0sU0FBUyxHQUFHLElBQUksa0JBQWEsQ0FBQztZQUNsQyxLQUFLO1lBQ0wsTUFBTTtZQUNOLEtBQUssRUFBRSxJQUFJO1NBQ1osQ0FBQyxDQUFDO1FBQ0gsT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUNsQyxPQUFPLENBQUMsT0FBTyxDQUFDLElBQUEsMEJBQVksRUFBQztZQUMzQixNQUFNO1lBQ04sS0FBSztZQUNMLFdBQVcsRUFBRSxPQUFPO1lBQ3BCLElBQUksRUFBRSxFQUFFO1lBQ1IsU0FBUyxFQUFFLElBQUksSUFBSSxFQUFFO1NBQ3RCLENBQUMsQ0FBQyxDQUFBO1FBQ0gsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsMEJBQTBCLEVBQUUsQ0FBQztRQUM3RCxPQUFPLElBQUksQ0FBQztLQUNiO1NBQU07UUFDTCxNQUFNLGtCQUFhLENBQUMsZ0JBQWdCLENBQ2xDLEVBQUUsTUFBTSxFQUFFLEtBQUssRUFBRSxFQUNqQixFQUFFLElBQUksRUFBRSxFQUFFLEtBQUssRUFBRSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUM1QyxDQUFDO1FBQ0YsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLEtBQUssS0FBSyxFQUFFO1lBQ3BDLE9BQU8sQ0FBQyxPQUFPLENBQUMsSUFBQSwwQkFBWSxFQUFDO2dCQUMzQixNQUFNO2dCQUNOLEtBQUs7Z0JBQ0wsV0FBVyxFQUFFLFNBQVM7Z0JBQ3RCLElBQUksRUFBRSxFQUFFO2dCQUNSLFNBQVMsRUFBRSxJQUFJLElBQUksRUFBRTthQUN0QixDQUFDLENBQUMsQ0FBQTtZQUNILElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLDRCQUE0QixFQUFFLENBQUM7U0FDaEU7YUFBTTtZQUNMLE9BQU8sQ0FBQyxPQUFPLENBQUMsSUFBQSwwQkFBWSxFQUFDO2dCQUMzQixNQUFNO2dCQUNOLEtBQUs7Z0JBQ0wsV0FBVyxFQUFFLE9BQU87Z0JBQ3BCLElBQUksRUFBRSxFQUFFO2dCQUNSLFNBQVMsRUFBRSxJQUFJLElBQUksRUFBRTthQUN0QixDQUFDLENBQUMsQ0FBQTtZQUNILElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLDBCQUEwQixFQUFFLENBQUM7U0FDOUQ7UUFDRCxPQUFPLElBQUksQ0FBQztLQUNiO0FBQ0gsQ0FBQyxDQUFBLENBQUM7QUFyRFcsUUFBQSxPQUFPLFdBcURsQjtBQUdLLE1BQU0sV0FBVyxHQUFHLENBQU8sTUFBYyxFQUFFLEtBQVUsRUFBRSxFQUFFO0lBQzlELGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxrQkFBa0IsQ0FBQyxDQUFDO0lBQzNDLE1BQU0sQ0FBQyxXQUFXLEVBQUUsWUFBWSxDQUFDLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDO1FBQ3BELGFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsS0FBSyxFQUFFLENBQUM7UUFDN0Isc0JBQWlCLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDO0tBQzFDLENBQUMsQ0FBQztJQUNILElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFDekMsSUFBSSxDQUFDLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUMxQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxlQUFlLEVBQUUsQ0FBQztRQUNqRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxDQUFDLFlBQVksSUFBSSxZQUFZLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtRQUM3QyxNQUFNLFNBQVMsR0FBRyxJQUFJLHNCQUFpQixDQUFDO1lBQ3RDLEtBQUs7WUFDTCxNQUFNO1lBQ04sVUFBVSxFQUFFLElBQUk7U0FDakIsQ0FBQyxDQUFDO1FBQ0gsT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUNsQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSw2QkFBNkIsRUFBRSxDQUFDO1FBQ2hFLE9BQU8sSUFBSSxDQUFDO0tBQ2I7U0FBTTtRQUNMLE1BQU0sc0JBQWlCLENBQUMsZ0JBQWdCLENBQ3RDLEVBQUUsTUFBTSxFQUFFLEtBQUssRUFBRSxFQUNqQixFQUFFLElBQUksRUFBRSxFQUFFLFVBQVUsRUFBRSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEVBQUUsRUFBRSxDQUN0RCxDQUFDO1FBQ0YsSUFBSSxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssS0FBSyxFQUFFO1lBQ3pDLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLCtCQUErQixFQUFFLENBQUM7U0FDbkU7YUFBTTtZQUNMLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLDZCQUE2QixFQUFFLENBQUM7U0FDakU7UUFDRCxPQUFPLElBQUksQ0FBQztLQUNiO0FBQ0gsQ0FBQyxDQUFBLENBQUM7QUFoQ1csUUFBQSxXQUFXLGVBZ0N0QjtBQUVLLE1BQU0sZ0JBQWdCLEdBQUcsQ0FBTyxLQUFVLEVBQUUsRUFBRTtJQUNuRCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUNoRCxNQUFNLENBQUMsV0FBVyxDQUFDLEdBQUcsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDO1FBQ3RDLGFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsS0FBSyxFQUFFLENBQUM7S0FDOUIsQ0FBQyxDQUFDO0lBQ0gsMkNBQTJDO0lBQzNDLElBQUksQ0FBQyxXQUFXLElBQUksV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDMUMsTUFBTSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSxlQUFlLEVBQUUsQ0FBQztRQUN2RCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0Qsc0RBQXNEO0lBQ3RELHNEQUFzRDtJQUV0RCxJQUFJLE9BQU8sR0FBRyxNQUFNLDBCQUFpQixDQUFDLFNBQVMsQ0FBQztRQUM5QyxFQUFFLE1BQU0sRUFBRSxFQUFFLEtBQUssRUFBRSxFQUFFO1FBQ3JCO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLFdBQVcsRUFBRSxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsRUFBRTtnQkFDbEQsSUFBSSxFQUFFLE9BQU87Z0JBQ2IsUUFBUSxFQUFFO29CQUNSLEVBQUUsTUFBTSxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsS0FBSyxFQUFFLENBQUMsTUFBTSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsRUFBRTtpQkFDNUQ7Z0JBQ0QsRUFBRSxFQUFFLGtCQUFrQjthQUN2QjtTQUNGO1FBQ0Q7WUFDRSxRQUFRLEVBQUU7Z0JBQ1IsTUFBTSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsdUJBQXVCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7Z0JBQ3RELFFBQVEsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLDRCQUE0QixFQUFFLENBQUMsQ0FBQyxFQUFFO2dCQUM3RCxRQUFRLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyw0QkFBNEIsRUFBRSxDQUFDLENBQUMsRUFBRTtnQkFDN0QsTUFBTSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsMEJBQTBCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7Z0JBQ3pELEdBQUcsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLHVCQUF1QixFQUFFLENBQUMsQ0FBQyxFQUFFO2dCQUNuRCxVQUFVLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyw4QkFBOEIsRUFBRSxDQUFDLENBQUMsRUFBRTthQUNsRTtTQUNGO0tBQ0YsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQ1Ysc0JBQXNCO0lBSXRCLE1BQU0sSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRSw4QkFBOEIsRUFBRSxDQUFDO0lBQ3RGLE9BQU8sSUFBSSxDQUFDO0FBRWQsQ0FBQyxDQUFBLENBQUM7QUEzQ1csUUFBQSxnQkFBZ0Isb0JBMkMzQjtBQUVLLE1BQU0sYUFBYSxHQUFHLENBQU8sS0FBVSxFQUM1QyxLQUFVLEVBQ1YsT0FBWSxFQUFFLEVBQUU7SUFDaEIsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLG9CQUFvQixDQUFDLENBQUM7SUFFN0MsSUFBSSxRQUFRLEdBQUcsSUFBQSwwQkFBa0IsRUFBQyxLQUFLLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ3pELElBQUksVUFBVSxHQUFHLE1BQU0sb0JBQVUsQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLENBQUM7SUFDdEQsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO0lBQ2QsSUFBSSxVQUFVLElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDdkMsSUFBSSxhQUFhLEdBQUcsSUFBQSwwQkFBa0IsRUFBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ3hELE1BQU0sVUFBVSxHQUFHLE1BQU0sb0JBQVUsQ0FBQyxTQUFTLENBQUMsYUFBYSxDQUFDLENBQUM7UUFFN0QsS0FBSyxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUM7UUFDNUIsSUFBSSxJQUFJLEdBQUc7WUFDVCxPQUFPLEVBQUUsOEJBQThCO1lBQ3ZDLElBQUksRUFBRTtnQkFDSixVQUFVLEVBQUUsS0FBSztnQkFDakIsS0FBSyxFQUFFLEtBQUs7Z0JBQ1osV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO29CQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7b0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUM3QyxnQkFBZ0IsRUFBRSxVQUFVLENBQUMsTUFBTTtnQkFDbkMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMzRCxJQUFJLEVBQUUsVUFBVTthQUNqQjtTQUNGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxJQUFJLEdBQUc7UUFDVCxPQUFPLEVBQUUsa0JBQWtCO1FBQzNCLElBQUksRUFBRTtZQUNKLFVBQVUsRUFBRSxDQUFDLEVBQUUsS0FBSyxFQUFFLENBQUM7WUFDdkIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1lBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztZQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO2dCQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM3QyxnQkFBZ0IsRUFBRSxVQUFVLENBQUMsTUFBTTtZQUNuQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDM0QsSUFBSSxFQUFFLEVBQUU7U0FDVDtLQUNGLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUVkLENBQUMsQ0FBQSxDQUFDO0FBaERXLFFBQUEsYUFBYSxpQkFnRHhCO0FBRUssTUFBTSxXQUFXLEdBQUcsQ0FBTyxNQUFjLEVBQUUsSUFBUyxFQUFFLFdBQWdCLEVBQUUsRUFBRTtJQUMvRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsa0JBQWtCLENBQUMsQ0FBQztJQUMzQyxJQUFJLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxDQUFDO0lBQ3pDLElBQUksYUFBYSxHQUFHLEVBQUUsQ0FBQztJQUN2QixJQUNFLENBQUMsV0FBVyxDQUFDLE9BQU87UUFDcEIsV0FBVyxDQUFDLE9BQU8sS0FBSyxJQUFJO1FBQzVCLFdBQVcsQ0FBQyxPQUFPLEtBQUssU0FBUyxFQUNqQztRQUNBLElBQUksR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLDZCQUE2QixFQUFFLENBQUM7UUFDL0QsT0FBTyxJQUFJLENBQUM7S0FDYjtTQUFNO1FBQ0wsYUFBYSxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQztZQUNuQyxHQUFHLEVBQUUsV0FBVyxDQUFDLE9BQU87U0FDekIsQ0FBQyxDQUFDO0tBQ0o7SUFFRCxPQUFPLENBQUMsR0FBRyxDQUFDLGdCQUFnQixFQUFFLGFBQWEsQ0FBQyxDQUFDO0lBRTdDLE1BQU0sYUFBYSxHQUFHLE1BQU0sMEJBQWtCO1NBQzNDLElBQUksQ0FBQztRQUNKLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztRQUNqQixNQUFNLEVBQUUsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU07S0FDaEMsQ0FBQztTQUNELElBQUksQ0FBQyxFQUFFLFFBQVEsRUFBRSxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7SUFFMUIsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsRUFBRSxhQUFhLENBQUMsQ0FBQztJQUU3QyxNQUFNLEdBQUcsR0FBRyxNQUFNLGFBQVEsQ0FBQyxnQkFBZ0IsQ0FDekMsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxXQUFXLENBQUMsR0FBRyxFQUFFLFNBQVMsRUFBRSxXQUFXLENBQUMsU0FBUyxFQUFFLEVBQzNFO1FBQ0UsSUFBSSxFQUFFO1lBQ0osTUFBTSxFQUFFLFNBQVM7U0FDbEI7S0FDRixDQUNGLENBQUE7SUFDRCxNQUFNLElBQUEseUJBQWlCLEVBQUMsTUFBTSxFQUFFLElBQUksRUFBRSxXQUFXLEVBQUUsYUFBYSxFQUFFLFNBQVMsRUFBRSxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUM7SUFDaEcsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsaUNBQWlDLEVBQUUsQ0FBQztJQUNwRSxPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFBO0FBdkNZLFFBQUEsV0FBVyxlQXVDdkI7QUFFTSxNQUFNLGlCQUFpQixHQUFHLENBQU8sTUFBYyxFQUFFLElBQVMsRUFBRSxXQUFnQixFQUFFLFdBQW1CLEVBQUUsWUFBb0IsRUFBRSxhQUFxQixFQUFFLEVBQUU7SUFDdkosTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDO1FBQ2hCLGFBQVEsQ0FBQyxnQkFBZ0IsQ0FDdkIsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEtBQUssRUFBRSxFQUNuQjtZQUNFLElBQUksRUFBRTtnQkFDSixPQUFPLEVBQUUsTUFBTTtnQkFDZixZQUFZLEVBQUUsYUFBYSxDQUFDLENBQUMsQ0FBQyxhQUFhLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxlQUFlLENBQUMsSUFBSTtnQkFDdkUsVUFBVSxFQUFFLGNBQWM7Z0JBQzFCLFFBQVEsRUFBRSxJQUFJO2dCQUNkLFVBQVUsRUFBRSxJQUFJO2FBQ2pCO1NBQ0YsQ0FDRjtRQUNELE9BQU8sQ0FBQyxPQUFPLENBQUMsSUFBQSwwQkFBWSxFQUFDO1lBQzNCLE1BQU0sRUFBRSxZQUFZLElBQUksVUFBVSxDQUFDLENBQUMsQ0FBQyxXQUFXLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxNQUFNO1lBQ2pFLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztZQUNqQixXQUFXO1lBQ1gsSUFBSSxFQUFFLEVBQUU7WUFDUixTQUFTLEVBQUUsSUFBSSxJQUFJLEVBQUU7U0FDdEIsQ0FBQyxDQUFDO1FBQ0gsSUFBQSxzQ0FBZSxFQUFDO1lBQ2QsTUFBTTtZQUNOLEtBQUssRUFBRSxJQUFJLENBQUMsS0FBSztZQUNqQixJQUFJLEVBQUUsV0FBVyxDQUFDLFFBQVE7WUFDMUIsS0FBSyxFQUFFLFlBQVksSUFBSSxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsV0FBVyxDQUFDLFVBQVU7WUFDOUQsYUFBYSxFQUFFLFdBQVcsQ0FBQyxTQUFTO1lBQ3BDLFlBQVksRUFBRSxXQUFXLENBQUMsT0FBTztZQUNqQyxlQUFlLEVBQUUsSUFBSSxDQUFDLGVBQWUsQ0FBQyxlQUFlO1lBQ3JELG1CQUFtQixFQUFFLElBQUksQ0FBQyxlQUFlLENBQUMsSUFBSTtZQUM5QyxZQUFZO1NBQ2IsQ0FBQztLQUdILENBQUMsQ0FBQztBQUNMLENBQUMsQ0FBQSxDQUFBO0FBbkNZLFFBQUEsaUJBQWlCLHFCQW1DN0I7QUFHTSxNQUFNLFNBQVMsR0FBRyxDQUFPLE1BQWMsRUFBRSxJQUFTLEVBQUUsV0FBZ0IsRUFBRSxFQUFFO0lBQzdFLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxnQkFBZ0IsQ0FBQyxDQUFDO0lBQ3pDLElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFFekMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsRUFBRSxXQUFXLENBQUMsR0FBRyxDQUFDLENBQUM7SUFFckQsZ0NBQWdDO0lBRWhDLElBQ0UsQ0FBQyxXQUFXLENBQUMsT0FBTztRQUNwQixXQUFXLENBQUMsT0FBTyxLQUFLLElBQUk7UUFDNUIsV0FBVyxDQUFDLE9BQU8sS0FBSyxTQUFTLEVBQ2pDO1FBQ0EsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsNkJBQTZCLEVBQUUsQ0FBQztRQUMvRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsTUFBTSxPQUFPLENBQUMsR0FBRyxDQUFDO1FBQ2hCLGFBQVEsQ0FBQyxnQkFBZ0IsQ0FDdkIsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLEtBQUssRUFBRSxFQUNuQjtZQUNFLElBQUksRUFBRTtnQkFDSixVQUFVLEVBQUUsY0FBYzthQUMzQjtTQUNGLENBQ0Y7UUFDRCxhQUFRLENBQUMsZ0JBQWdCLENBQ3ZCLEVBQUUsTUFBTSxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsV0FBVyxDQUFDLEdBQUcsRUFBRSxTQUFTLEVBQUUsV0FBVyxDQUFDLFNBQVMsRUFBRSxFQUMzRTtZQUNFLElBQUksRUFBRTtnQkFDSixNQUFNLEVBQUUsVUFBVTthQUNuQjtTQUNGLENBQ0YsQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLEVBQUU7WUFDZCxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFBO1lBQ2xCLE9BQU8sQ0FBQyxHQUFHLENBQUMsd0JBQXdCLENBQUMsQ0FBQTtRQUV2QyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsQ0FBQyxHQUFHLEVBQUUsRUFBRTtZQUNkLE9BQU8sQ0FBQyxHQUFHLENBQUMsc0JBQXNCLEVBQUUsR0FBRyxDQUFDLENBQUE7WUFDeEMsT0FBTyxDQUFDLE9BQU8sQ0FBQyxJQUFBLDBCQUFZLEVBQUM7Z0JBQzNCLE1BQU07Z0JBQ04sS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO2dCQUNqQixXQUFXLEVBQUUsY0FBYztnQkFDM0IsSUFBSSxFQUFFLEVBQUU7Z0JBQ1IsU0FBUyxFQUFFLElBQUksSUFBSSxFQUFFO2FBQ3RCLENBQUMsQ0FBQyxDQUFBO1FBQ0wsQ0FBQyxDQUFDO0tBR0gsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsaUNBQWlDLEVBQUUsQ0FBQztJQUNwRSxPQUFPLElBQUksQ0FBQztBQUVkLENBQUMsQ0FBQSxDQUFDO0FBcERXLFFBQUEsU0FBUyxhQW9EcEI7QUFFSyxNQUFNLGVBQWUsR0FBRyxDQUFPLE1BQWMsRUFBRSxJQUFTLEVBQUUsV0FBZ0IsRUFBRSxFQUFFO0lBQ25GLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxzQkFBc0IsQ0FBQyxDQUFDO0lBQy9DLElBQUksSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLENBQUM7SUFFekMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsRUFBRSxXQUFXLENBQUMsR0FBRyxDQUFDLENBQUM7SUFFckQsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFlBQVksRUFBRTtRQUVwQyxnQ0FBZ0M7UUFDaEMsSUFBSSxhQUFhLEdBQUcsRUFBRSxDQUFDO1FBQ3ZCLElBQ0UsQ0FBQyxXQUFXLENBQUMsT0FBTztZQUNwQixXQUFXLENBQUMsT0FBTyxLQUFLLElBQUk7WUFDNUIsV0FBVyxDQUFDLE9BQU8sS0FBSyxTQUFTLEVBQ2pDO1lBQ0EsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxPQUFPLEVBQUUsNkJBQTZCLEVBQUUsQ0FBQztZQUMvRCxPQUFPLElBQUksQ0FBQztTQUNiO2FBQU07WUFDTCxhQUFhLEdBQUcsTUFBTSxjQUFTLENBQUMsSUFBSSxDQUFDO2dCQUNuQyxHQUFHLEVBQUUsV0FBVyxDQUFDLE9BQU87YUFDekIsQ0FBQyxDQUFDO1NBQ0o7UUFDRCxJQUFJLFVBQVUsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUFDLFVBQVUsQ0FBQyxDQUFDO1FBQ2hELE9BQU8sQ0FBQyxHQUFHLENBQUMsZ0JBQWdCLEVBQUUsYUFBYSxDQUFDLENBQUM7UUFDN0MsT0FBTyxDQUFDLEdBQUcsQ0FBQyxnQkFBZ0IsRUFBRSxVQUFVLENBQUMsQ0FBQztRQUUxQyxNQUFNLGFBQWEsR0FBRyxNQUFNLDBCQUFrQjthQUMzQyxJQUFJLENBQUM7WUFDSixLQUFLLEVBQUUsSUFBSSxDQUFDLEtBQUs7WUFDakIsTUFBTSxFQUFFLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNO1NBQ2hDLENBQUM7YUFDRCxJQUFJLENBQUMsRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBRTFCLE9BQU8sQ0FBQyxHQUFHLENBQUMsZ0JBQWdCLEVBQUUsYUFBYSxDQUFDLENBQUM7UUFFN0MsTUFBTSxJQUFBLHlCQUFpQixFQUFDLE1BQU0sRUFBRSxJQUFJLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxZQUFZLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFFcEYsSUFBSSxHQUFHLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsaUNBQWlDLEVBQUUsQ0FBQztRQUNwRSxPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtRQUNqQyxNQUFNLFlBQVksR0FBRyxNQUFNLFVBQVUsQ0FBQyxXQUFXLEVBQUUsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ2pFLE9BQU8sWUFBWSxDQUFDO0tBQ3JCO0FBQ0gsQ0FBQyxDQUFBLENBQUM7QUE1Q1csUUFBQSxlQUFlLG1CQTRDMUI7QUFFRixNQUFNLFVBQVUsR0FBRyxDQUFPLE9BQVksRUFBRSxNQUFjLEVBQUUsSUFBUyxFQUFFLEVBQUU7SUFDbkUsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLGlCQUFpQixDQUFDLENBQUM7SUFDMUMsSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsQ0FBQztJQUN6Qyw4QkFBOEI7SUFDOUIsSUFBSSxPQUFPLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtRQUNwQyxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sRUFBRSx3QkFBd0IsRUFBRSxDQUFDO1FBQzFELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxNQUFNLGFBQVEsQ0FBQyxnQkFBZ0IsQ0FDN0IsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxPQUFPLENBQUMsR0FBRyxFQUFFLFNBQVMsRUFBRSxPQUFPLENBQUMsU0FBUyxFQUFFLEVBQ25FO1FBQ0UsSUFBSSxFQUFFO1lBQ0osTUFBTSxFQUFFLFVBQVU7U0FDbkI7S0FDRixDQUNGLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxFQUFFO1FBQ2QsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQTtRQUNsQixPQUFPLENBQUMsR0FBRyxDQUFDLHdCQUF3QixDQUFDLENBQUE7SUFFdkMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUU7UUFDZCxPQUFPLENBQUMsR0FBRyxDQUFDLHNCQUFzQixFQUFFLEdBQUcsQ0FBQyxDQUFBO0lBQzFDLENBQUMsQ0FBQyxDQUFBO0lBQ0YsWUFBWTtJQUNaLE1BQU0sSUFBQSxvQkFBTSxFQUFDO1FBQ1gsUUFBUSxFQUFFLE1BQU07UUFDaEIsS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1FBQ2pCLFFBQVEsRUFBRSxPQUFPLENBQUMsUUFBUTtRQUMxQixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7UUFDekIsU0FBUyxFQUFFLE9BQU8sQ0FBQyxTQUFTO1FBQzVCLGVBQWUsRUFBRSxJQUFJLENBQUMsZUFBZSxDQUFDLElBQUk7UUFDMUMsYUFBYSxFQUFFLElBQUksQ0FBQyxlQUFlLENBQUMsSUFBSTtLQUN6QyxDQUFDLENBQUM7SUFDSCxPQUFPLENBQUMsT0FBTyxDQUFDLElBQUEsMEJBQVksRUFBQztRQUMzQixNQUFNO1FBQ04sS0FBSyxFQUFFLElBQUksQ0FBQyxLQUFLO1FBQ2pCLFdBQVcsRUFBRSxZQUFZO1FBQ3pCLElBQUksRUFBRSxFQUFFO1FBQ1IsU0FBUyxFQUFFLElBQUksSUFBSSxFQUFFO0tBQ3RCLENBQUMsQ0FBQztRQUNELElBQUksR0FBRztZQUNMLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLHdCQUF3QjtTQUNsQyxDQUFDO0lBQ0osT0FBTyxJQUFJLENBQUM7QUFDZCxDQUFDLENBQUEsQ0FBQztBQUdLLE1BQU0sa0JBQWtCLEdBQUcsQ0FDaEMsRUFBVSxFQUNWLEtBQVUsRUFDVixPQUFZLEVBQ1osRUFBRTs7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUNoRCxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUM7SUFDaEIsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sRUFBRSxLQUFLLENBQUMsTUFBTSxHQUFFLENBQUM7S0FDOUM7SUFDRCxJQUFJLEtBQUssQ0FBQyxPQUFPLEVBQUU7UUFDakIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxPQUFPLEdBQUUsQ0FBQztLQUNoRDtJQUNELElBQUksS0FBSyxDQUFDLFVBQVUsSUFBSSxDQUFDLFNBQVMsRUFBRSxjQUFjLEVBQUUsWUFBWSxDQUFDLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxVQUFVLENBQUMsRUFBRTtRQUM1RixNQUFNLG1DQUFRLE1BQU0sS0FBRSxVQUFVLEVBQUUsS0FBSyxDQUFDLFVBQVUsR0FBRSxDQUFDO0tBQ3REO0lBQ0QsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE9BQU8sQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFBO1FBQ3pCLE1BQU0sTUFBTSxHQUFHLElBQUEsMEJBQWdCLEVBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQzlDLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sR0FBRSxDQUFDO0tBQ2hDO0lBQ0QsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsR0FBRyxFQUFFLEVBQUUsR0FBRSxDQUFDO0lBRWhDLE1BQU0sUUFBUSxHQUFHLElBQUEsd0NBQTBCLEVBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRSxLQUFLLENBQUMsQ0FBQztJQUNwRSxJQUFJLFdBQVcsR0FBRyxNQUFNLG9CQUFlLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQ25FLFdBQVcsR0FBRyxXQUFXLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7O1FBRXJDLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLEVBQUU7WUFDakMsSUFDRSxDQUFBLE1BQUEsSUFBSSxDQUFDLGNBQWMsMENBQUUsZUFBZSxLQUFJLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxFQUV0SjtnQkFDQSxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxJQUFJLENBQUM7YUFDekM7aUJBQU07Z0JBQ0wsSUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLEdBQUcsS0FBSyxDQUFDO2FBQzFDO1NBQ0Y7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNkLENBQUMsQ0FBQyxDQUFDO0lBQ0gsSUFBSSxJQUFJLEdBQUcsRUFBRSxDQUFDO0lBQ2QsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO0lBQ2QsSUFBSSxXQUFXLElBQUksV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDekMsSUFBSSxhQUFhLEdBQUcsSUFBQSx3Q0FBMEIsRUFBQyxNQUFNLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ2pFLE1BQU0sVUFBVSxHQUFHLE1BQU0sb0JBQWUsQ0FBQyxTQUFTLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDbEUsS0FBSyxHQUFHLE1BQUEsVUFBVSxDQUFDLENBQUMsQ0FBQywwQ0FBRSxLQUFLLENBQUM7UUFFN0IsSUFBSSxHQUFHO1lBQ0wsS0FBSyxFQUFFLEtBQUs7WUFDWixPQUFPLEVBQUUsd0NBQXdDO1lBQ2pELElBQUksRUFBRTtnQkFDSixVQUFVLEVBQUUsS0FBSztnQkFDakIsS0FBSyxFQUFFLEtBQUs7Z0JBQ1osV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO29CQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7b0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUM3QyxnQkFBZ0IsRUFBRSxXQUFXLENBQUMsTUFBTTtnQkFDcEMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMzRCxJQUFJLEVBQUUsV0FBVzthQUNsQjtTQUNGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsSUFBSSxHQUFHO1FBQ0wsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsd0NBQXdDO1FBQ2pELElBQUksRUFBRTtZQUNKLFVBQVUsRUFBRSxDQUFDLEVBQUUsS0FBSyxFQUFFLENBQUM7WUFDdkIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1lBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztZQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO2dCQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM3QyxnQkFBZ0IsRUFBRSxXQUFXLENBQUMsTUFBTTtZQUNwQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDM0QsSUFBSSxFQUFFLEVBQUU7U0FDVDtLQUNGLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBbkZXLFFBQUEsa0JBQWtCLHNCQW1GN0I7QUFHSyxNQUFNLDBCQUEwQixHQUFHLENBQU8sS0FBVSxFQUFFLE9BQVksRUFBRSxFQUFFO0lBQzNFLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxpQ0FBaUMsQ0FBQyxDQUFDO0lBQzFELElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQztJQUNoQixPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQTtJQUV6QixJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE1BQU0sRUFBRTtRQUNoQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxNQUFNLEVBQUUsS0FBSyxDQUFDLE1BQU0sR0FBRSxDQUFDO0tBQzlDO0lBQ0QsSUFBSSxLQUFLLENBQUMsT0FBTyxFQUFFO1FBQ2pCLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE9BQU8sRUFBRSxLQUFLLENBQUMsT0FBTyxHQUFFLENBQUM7S0FDaEQ7SUFDRCxJQUFJLEtBQUssQ0FBQyxVQUFVLElBQUksQ0FBQyxTQUFTLEVBQUUsY0FBYyxFQUFFLFlBQVksQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsVUFBVSxDQUFDLEVBQUU7UUFDNUYsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsVUFBVSxFQUFFLEtBQUssQ0FBQyxVQUFVLEdBQUUsQ0FBQztLQUN0RDtJQUNELElBQUksS0FBSyxDQUFDLFdBQVcsRUFBRTtRQUNyQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxXQUFXLEVBQUUsS0FBSyxDQUFDLFdBQVcsR0FBRSxDQUFDO0tBQ3hEO0lBRUQsTUFBTSxRQUFRLEdBQUcsSUFBQSxtQ0FBcUIsRUFBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQy9ELElBQUksV0FBVyxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQztJQUM1RCxXQUFXLEdBQUcsV0FBVyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFOztRQUNyQyxJQUFJLElBQUksQ0FBQyxVQUFVLEtBQUssU0FBUyxFQUFFO1lBQ2pDLElBQ0UsQ0FBQSxNQUFBLElBQUksQ0FBQyxjQUFjLDBDQUFFLGVBQWUsS0FBSSxDQUFDLElBQUEseUJBQU0sRUFBQyxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLElBQUEseUJBQU0sRUFBQyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsRUFDdEo7Z0JBQ0EsSUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLEdBQUcsSUFBSSxDQUFDO2FBQ3pDO2lCQUFNO2dCQUNMLElBQUksQ0FBQyxjQUFjLENBQUMsWUFBWSxHQUFHLEtBQUssQ0FBQzthQUMxQztTQUNGO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDZCxDQUFDLENBQUMsQ0FBQztJQUdILElBQUksS0FBSyxDQUFDLE1BQU0sS0FBSyxVQUFVLEVBQUU7UUFDL0IsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsVUFBVSxFQUFFLFNBQVMsR0FBRSxDQUFDO0tBQy9DO0lBRUQsSUFBSSxLQUFLLENBQUMsTUFBTSxLQUFLLFlBQVksRUFBRTtRQUNqQyxNQUFNLG1DQUFRLE1BQU0sS0FBRSxVQUFVLEVBQUUsWUFBWSxHQUFFLENBQUM7S0FDbEQ7SUFDRCxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7SUFDZCxJQUFJLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUN6QyxJQUFJLGFBQWEsR0FBRyxJQUFBLG1DQUFxQixFQUFDLE1BQU0sRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDNUQsTUFBTSxVQUFVLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLGFBQWEsQ0FBQyxDQUFDO1FBQzNELEtBQUssR0FBRyxVQUFVLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDO1FBQzVCLE1BQU0sSUFBSSxHQUFHO1lBQ1gsS0FBSyxFQUFFLEtBQUs7WUFDWixPQUFPLEVBQUUsa0NBQWtDO1lBQzNDLElBQUksRUFBRTtnQkFDSixVQUFVLEVBQUUsS0FBSztnQkFDakIsS0FBSyxFQUFFLEtBQUs7Z0JBQ1osV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO29CQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7b0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUM3QyxnQkFBZ0IsRUFBRSxXQUFXLENBQUMsTUFBTTtnQkFDcEMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMzRCxJQUFJLEVBQUUsV0FBVzthQUNsQjtTQUVGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsTUFBTSxJQUFJLEdBQUc7UUFDWCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSxrQ0FBa0M7UUFDM0MsSUFBSSxFQUFFO1lBQ0osVUFBVSxFQUFFLENBQUMsRUFBRSxLQUFLLEVBQUUsQ0FBQztZQUN2QixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO1lBQ3BDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBRUYsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUF4RlcsUUFBQSwwQkFBMEIsOEJBd0ZyQztBQUVLLE1BQU0sa0JBQWtCLEdBQUcsQ0FBTyxNQUFXLEVBQUUsS0FBVSxFQUFFLE9BQVksRUFBRSxFQUFFO0lBQ2hGLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxpQ0FBaUMsQ0FBQyxDQUFDO0lBQzFELElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQztJQUVoQixJQUFJLE1BQU0sRUFBRTtRQUNWLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sR0FBRSxDQUFBO0tBQy9CO0lBQ0QsSUFBSSxLQUFLLENBQUMsVUFBVSxJQUFJLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxFQUFFO1FBQzVGLE1BQU0sbUNBQVEsTUFBTSxLQUFFLFVBQVUsRUFBRSxLQUFLLENBQUMsVUFBVSxHQUFFLENBQUM7S0FDdEQ7SUFFRCxNQUFNLFFBQVEsR0FBRyxJQUFBLHdDQUEwQixFQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFDcEUsSUFBSSxXQUFXLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQzVELFdBQVcsR0FBRyxXQUFXLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7O1FBQ3JDLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLEVBQUU7WUFDakMsSUFDRSxDQUFBLE1BQUEsSUFBSSxDQUFDLGNBQWMsMENBQUUsZUFBZSxLQUFJLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxFQUN0SjtnQkFDQSxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxJQUFJLENBQUM7YUFDekM7aUJBQU07Z0JBQ0wsSUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLEdBQUcsS0FBSyxDQUFDO2FBQzFDO1NBQ0Y7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNkLENBQUMsQ0FBQyxDQUFDO0lBRUgsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO0lBQ2QsSUFBSSxXQUFXLElBQUksV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDekMsSUFBSSxhQUFhLEdBQUcsSUFBQSx3Q0FBMEIsRUFBQyxNQUFNLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ2pFLE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMzRCxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUM1QixNQUFNLElBQUksR0FBRztZQUNYLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLHdDQUF3QztZQUNqRCxJQUFJLEVBQUU7Z0JBQ0osS0FBSyxFQUFFLEtBQUs7Z0JBQ1osV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMvQixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7Z0JBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO29CQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7b0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUM3QyxnQkFBZ0IsRUFBRSxXQUFXLENBQUMsTUFBTTtnQkFDcEMsUUFBUSxFQUFFLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO2dCQUMzRCxJQUFJLEVBQUUsV0FBVzthQUNsQjtTQUVGLENBQUM7UUFDRixPQUFPLElBQUksQ0FBQztLQUNiO0lBQ0QsTUFBTSxJQUFJLEdBQUc7UUFDWCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSx3Q0FBd0M7UUFDakQsSUFBSSxFQUFFO1lBQ0osS0FBSyxFQUFFLEtBQUs7WUFDWixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO1lBQ3BDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBRUYsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFyRVcsUUFBQSxrQkFBa0Isc0JBcUU3QjtBQUVLLE1BQU0sYUFBYSxHQUFHLENBQzNCLE1BQWMsRUFDZCxLQUFVLEVBQ1YsT0FBWSxFQUNaLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsb0JBQW9CLENBQUMsQ0FBQztJQUM3QyxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUM7SUFFaEIsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sbUNBQVEsTUFBTSxLQUFFLE1BQU0sRUFBRSxLQUFLLENBQUMsTUFBTSxHQUFFLENBQUM7S0FDOUM7SUFDRCxJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE9BQU8sRUFBRTtRQUNqQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRSxDQUFDO0tBQ2hEO0lBQ0QsSUFBSSxLQUFLLENBQUMsVUFBVSxJQUFJLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxFQUFFO1FBQzVGLE1BQU0sbUNBQVEsTUFBTSxLQUFFLFVBQVUsRUFBRSxLQUFLLENBQUMsVUFBVSxHQUFFLENBQUM7S0FDdEQ7SUFDRCxJQUFJLEtBQUssQ0FBQyxXQUFXLEVBQUU7UUFDckIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsV0FBVyxFQUFFLEtBQUssQ0FBQyxXQUFXLEdBQUUsQ0FBQztLQUN4RDtJQUNELElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztJQUVkLElBQUksTUFBTSxFQUFFO1FBQ1YsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsSUFBSSxHQUFFLENBQUM7S0FDcEQ7SUFFRCxJQUNFLENBQUMsQ0FBQyxNQUFNLElBQUksTUFBTSxLQUFLLFNBQVMsSUFBSSxNQUFNLEtBQUssSUFBSSxDQUFDLEVBQ3BEO1FBQ0EsTUFBTSxJQUFJLEdBQUc7WUFDWCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFBRSxtQkFBbUI7U0FDN0IsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFFRCxNQUFNLFFBQVEsR0FBRyxJQUFBLG1DQUFxQixFQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFDL0QsSUFBSSxXQUFXLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQzVELFdBQVcsR0FBRyxXQUFXLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7O1FBQ3JDLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLEVBQUU7WUFDakMsSUFDRSxDQUFBLE1BQUEsSUFBSSxDQUFDLGNBQWMsMENBQUUsZUFBZSxLQUFJLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsZUFBZSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxPQUFPLENBQUMsSUFBQSx5QkFBTSxFQUFDLElBQUksSUFBSSxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxFQUN0SjtnQkFDQSxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxJQUFJLENBQUM7YUFDekM7aUJBQU07Z0JBQ0wsSUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLEdBQUcsS0FBSyxDQUFDO2FBQzFDO1NBQ0Y7UUFDRCxPQUFPLElBQUksQ0FBQztJQUNkLENBQUMsQ0FBQyxDQUFDO0lBRUgsSUFBSSxXQUFXLElBQUksV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDekMsSUFBSSxhQUFhLEdBQUcsSUFBQSxtQ0FBcUIsRUFBQyxNQUFNLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQzVELE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMzRCxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUM1QixNQUFNLElBQUksR0FBRztZQUNYLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLGtDQUFrQztZQUMzQyxJQUFJLEVBQUU7Z0JBQ0osVUFBVSxFQUFFLEtBQUs7Z0JBQ2pCLEtBQUssRUFBRSxLQUFLO2dCQUNaLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztnQkFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztvQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO29CQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztnQkFDN0MsZ0JBQWdCLEVBQUUsV0FBVyxDQUFDLE1BQU07Z0JBQ3BDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztnQkFDM0QsSUFBSSxFQUFFLFdBQVc7YUFDbEI7U0FDRixDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUNELE1BQU0sSUFBSSxHQUFHO1FBQ1gsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsa0NBQWtDO1FBQzNDLElBQUksRUFBRTtZQUNKLFVBQVUsRUFBRSxDQUFDLEVBQUUsS0FBSyxFQUFFLENBQUM7WUFDdkIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1lBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztZQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO2dCQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM3QyxnQkFBZ0IsRUFBRSxXQUFXLENBQUMsTUFBTTtZQUNwQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDM0QsSUFBSSxFQUFFLEVBQUU7U0FDVDtLQUVGLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUNkLENBQUMsQ0FBQSxDQUFDO0FBL0ZXLFFBQUEsYUFBYSxpQkErRnhCO0FBR0ssTUFBTSxpQkFBaUIsR0FBRyxDQUFPLE1BQVcsRUFBRSxFQUFFO0lBQ3JELGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSx3QkFBd0IsQ0FBQyxDQUFDO0lBQ2pELE1BQU0sUUFBUSxHQUFHLElBQUEsdUNBQXlCLEVBQUMsTUFBTSxDQUFDLENBQUM7SUFFbkQsSUFBSSxjQUFjLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBRS9ELElBQUksY0FBYyxJQUFJLGNBQWMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1FBQy9DLGNBQWMsR0FBRyxjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUU7O1lBQzNDLElBQUksSUFBSSxDQUFDLFVBQVUsS0FBSyxTQUFTLEVBQUU7Z0JBQ2pDLElBQ0UsQ0FBQSxNQUFBLElBQUksQ0FBQyxjQUFjLDBDQUFFLGVBQWUsS0FBSSxDQUFDLElBQUEseUJBQU0sRUFBQyxJQUFJLElBQUksQ0FBQyxJQUFJLENBQUMsY0FBYyxDQUFDLGVBQWUsQ0FBQyxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLElBQUEseUJBQU0sRUFBQyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsRUFFdEo7b0JBQ0EsSUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLEdBQUcsSUFBSSxDQUFDO2lCQUN6QztxQkFBTTtvQkFDTCxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxLQUFLLENBQUM7aUJBQzFDO2FBQ0Y7WUFFRCxPQUFPLElBQUksQ0FBQztRQUNkLENBQUMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxXQUFXLHFCQUNWLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FFckIsQ0FBQztRQUNGLElBQUksVUFBVSxHQUFHLENBQUMsQ0FBQztRQUNuQixJQUFJLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssU0FBUyxFQUFFO1lBQzlDLElBQUksUUFBUSxHQUFHLElBQUEsZ0NBQWtCLEVBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQzlDLE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUN0RCxJQUFJLFVBQVUsSUFBSSxVQUFVLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtnQkFDdkMsVUFBVSxHQUFHLFVBQVUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUM7YUFDdkM7U0FDRjtRQUNELCtDQUErQztRQUMvQzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7ZUFtQ087UUFDUCxNQUFNLElBQUksR0FBRztZQUNYLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLHNDQUFzQztZQUMvQyxJQUFJLEVBQUUsV0FBVztTQUNsQixDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUNELE1BQU0sSUFBSSxHQUFHO1FBQ1gsS0FBSyxFQUFFLElBQUk7UUFDWCxPQUFPLEVBQUUsa0JBQWtCO1FBQzNCLElBQUksRUFBRSxFQUFFO0tBQ1QsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFwRlcsUUFBQSxpQkFBaUIscUJBb0Y1QjtBQUNLLE1BQU0saUJBQWlCLEdBQUcsQ0FBTyxNQUFXLEVBQUUsRUFBRTtJQUNyRCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsd0JBQXdCLENBQUMsQ0FBQztJQUVqRCxJQUFJLGNBQWMsR0FBRyxNQUFNLGFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDLEdBQUcsRUFBRSxVQUFVLEVBQUUsU0FBUyxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsQ0FBQyxDQUFDO0lBRXZHLElBQUksY0FBYyxJQUFJLGNBQWMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1FBQy9DLElBQUksV0FBVyxHQUFHLEVBQUUsQ0FBQTtRQUNwQixNQUFNLE9BQU8sR0FBRyxNQUFNLGlCQUFZLENBQUMsSUFBSSxDQUFDLEVBQUUsR0FBRyxFQUFFLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUFBO1FBRTdFLHNCQUFzQjtRQUN0QixJQUFJLENBQUMsT0FBTyxJQUFJLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1lBQ2xDLE1BQU0sSUFBSSxHQUFHO2dCQUNYLEtBQUssRUFBRSxJQUFJO2dCQUNYLE9BQU8sRUFBRSxrQkFBa0I7Z0JBQzNCLElBQUksRUFBRSxFQUFFO2FBQ1QsQ0FBQztZQUNGLE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFDRCxJQUFJLElBQUksR0FBRyxFQUFFLENBQUE7UUFDYixLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsT0FBTyxDQUFDLE1BQU0sRUFBRSxDQUFDLEVBQUUsRUFBRTtZQUN2QyxJQUNFLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxlQUFlLElBQUksQ0FBQyxJQUFBLHlCQUFNLEVBQUMsSUFBSSxJQUFJLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGVBQWUsQ0FBQyxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsT0FBTyxDQUFDLElBQUEseUJBQU0sRUFBQyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUMsRUFDbkk7Z0JBQ0EsV0FBVyxtQ0FDTixXQUFXLEtBQ2QsWUFBWSxFQUFFLElBQUksR0FDbkIsQ0FBQTthQUNGO2lCQUFNO2dCQUNMLFdBQVcsbUNBQ04sV0FBVyxLQUNkLFlBQVksRUFBRSxLQUFLLEdBQ3BCLENBQUE7YUFDRjtZQUNELFdBQVcsbUNBQ04sV0FBVyxLQUNkLFNBQVMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxFQUN6QixjQUFjLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGVBQWUsRUFDMUMsaUJBQWlCLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLGlCQUFpQixFQUMvQyxjQUFjLEVBQUUsY0FBYyxDQUFDLENBQUMsQ0FBQyxDQUFDLE9BQU8sRUFDekMsV0FBVyxFQUFFLGNBQWMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxVQUFVLEVBQ3pDLFNBQVMsRUFBRSxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxHQUNoQyxDQUFBO1lBRUQsSUFBSSxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsQ0FBQTtTQUN2QjtRQUVELE1BQU0sSUFBSSxHQUFHO1lBQ1gsS0FBSyxFQUFFLEtBQUs7WUFDWixPQUFPLEVBQUUscUNBQXFDO1lBQzlDLElBQUksRUFBRSxJQUFJO1NBQ1gsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxNQUFNLElBQUksR0FBRztRQUNYLEtBQUssRUFBRSxJQUFJO1FBQ1gsT0FBTyxFQUFFLGtCQUFrQjtRQUMzQixJQUFJLEVBQUUsRUFBRTtLQUNULENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUVkLENBQUMsQ0FBQSxDQUFBO0FBNURZLFFBQUEsaUJBQWlCLHFCQTREN0I7QUFFTSxNQUFNLGFBQWEsR0FBRyxDQUFPLE1BQVcsRUFBRSxLQUFVLEVBQUUsT0FBWSxFQUFFLEVBQUU7SUFDM0UsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLG9CQUFvQixDQUFDLENBQUM7SUFFN0MsTUFBTSxRQUFRLEdBQUcsSUFBQSxtQ0FBcUIsRUFBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBRS9ELHlHQUF5RztJQUN6RyxJQUFJLFVBQVUsR0FBRyxNQUFNLGFBQVEsQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7SUFDM0QsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDO0lBQ2QsSUFBSSxVQUFVLElBQUksVUFBVSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUU7UUFDdkMsSUFBSSxhQUFhLEdBQUcsSUFBQSxtQ0FBcUIsRUFBQyxNQUFNLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQzVELE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMzRCxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUM1QixNQUFNLElBQUksR0FBRztZQUNYLEtBQUssRUFBRSxLQUFLO1lBQ1osT0FBTyxFQUFFLGtDQUFrQztZQUMzQyxJQUFJLEVBQUU7Z0JBQ0osVUFBVSxFQUFFLEtBQUs7Z0JBQ2pCLEtBQUssRUFBRSxLQUFLO2dCQUNaLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztnQkFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztvQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO29CQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztnQkFDN0MsZ0JBQWdCLEVBQUUsVUFBVSxDQUFDLE1BQU07Z0JBQ25DLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztnQkFDM0QsSUFBSSxFQUFFLFVBQVU7YUFDakI7U0FFRixDQUFDO1FBQ0YsT0FBTyxJQUFJLENBQUM7S0FDYjtJQUVELE1BQU0sSUFBSSxHQUFHO1FBQ1gsS0FBSyxFQUFFLEtBQUs7UUFDWixPQUFPLEVBQUUsZ0JBQWdCO1FBQ3pCLElBQUksRUFBRTtZQUNKLFVBQVUsRUFBRSxDQUFDLEVBQUUsS0FBSyxFQUFFLENBQUM7WUFDdkIsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDO1lBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztZQUNoQyxVQUFVLEVBQ1IsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDbkUsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxDQUFDO2dCQUM3QyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztZQUM3QyxnQkFBZ0IsRUFBRSxVQUFVLENBQUMsTUFBTTtZQUNuQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDM0QsSUFBSSxFQUFFLEVBQUU7U0FDVDtLQUVGLENBQUM7SUFDRixPQUFPLElBQUksQ0FBQztBQUVkLENBQUMsQ0FBQSxDQUFBO0FBcERZLFFBQUEsYUFBYSxpQkFvRHpCO0FBRU0sTUFBTSxzQkFBc0IsR0FBRyxDQUFPLEtBQWEsRUFBRSxFQUFFO0lBQzVELElBQUksT0FBTyxHQUFHLE1BQU0sYUFBUSxDQUFDLE9BQU8sQ0FBQyxFQUFFLEdBQUcsRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDO0lBQ3JELE1BQU0sUUFBUSxHQUFHLElBQUEsMkNBQTZCLEVBQUMsS0FBSyxFQUFFLE9BQU8sQ0FBQyxPQUFPLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDMUUsSUFBSSxjQUFjLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxDQUFDO0lBQy9ELE9BQU8sY0FBYyxDQUFDO0FBQ3hCLENBQUMsQ0FBQSxDQUFBO0FBTFksUUFBQSxzQkFBc0IsMEJBS2xDO0FBR00sTUFBTSxxQkFBcUIsR0FBRyxDQUNuQyxFQUFVLEVBQ1YsS0FBVSxFQUNWLE9BQVksRUFDWixFQUFFOztJQUNGLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSwwQkFBMEIsQ0FBQyxDQUFDO0lBQ25ELElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQztJQUNoQixJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE9BQU8sRUFBRTtRQUNqQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRSxDQUFDO0tBQ2hEO0lBQ0QsSUFBSSxLQUFLLENBQUMsVUFBVSxJQUFJLENBQUMsU0FBUyxFQUFFLGNBQWMsRUFBRSxZQUFZLENBQUMsQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxFQUFFO1FBQzVGLE1BQU0sbUNBQVEsTUFBTSxLQUFFLFVBQVUsRUFBRSxLQUFLLENBQUMsVUFBVSxHQUFFLENBQUM7S0FDdEQ7SUFDRCxJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUE7UUFDekIsTUFBTSxNQUFNLEdBQUcsSUFBQSwwQkFBZ0IsRUFBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDOUMsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxHQUFFLENBQUM7S0FDaEM7SUFDRCxNQUFNLG1DQUFRLE1BQU0sS0FBRSxNQUFNLEVBQUUsRUFBRSxHQUFFLENBQUM7SUFFbkMsTUFBTSxRQUFRLEdBQUcsSUFBQSxzQ0FBd0IsRUFBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ2xFLElBQUksV0FBVyxHQUFHLE1BQU0sc0JBQVksQ0FBQyxTQUFTLENBQUMsUUFBUSxDQUFDLENBQUMsSUFBSSxFQUFFLENBQUM7SUFFaEUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLENBQUMsTUFBTSxDQUFDLENBQUE7SUFDL0IsV0FBVyxHQUFHLFdBQVcsQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRTs7UUFDckMsSUFBSSxJQUFJLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtZQUNqQyxJQUNFLENBQUEsTUFBQSxJQUFJLENBQUMsY0FBYywwQ0FBRSxlQUFlLEtBQUksQ0FBQyxJQUFBLHlCQUFNLEVBQUMsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxlQUFlLENBQUMsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxJQUFBLHlCQUFNLEVBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxDQUFDLEVBRXRKO2dCQUNBLElBQUksQ0FBQyxjQUFjLENBQUMsWUFBWSxHQUFHLElBQUksQ0FBQzthQUN6QztpQkFBTTtnQkFDTCxJQUFJLENBQUMsY0FBYyxDQUFDLFlBQVksR0FBRyxLQUFLLENBQUM7YUFDMUM7U0FDRjtRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2QsQ0FBQyxDQUFDLENBQUM7SUFDSCxJQUFJLElBQUksR0FBRyxFQUFFLENBQUM7SUFDZCxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUM7SUFDZCxJQUFJLFdBQVcsSUFBSSxXQUFXLENBQUMsTUFBTSxHQUFHLENBQUMsRUFBRTtRQUN6QyxJQUFJLGFBQWEsR0FBRyxJQUFBLHNDQUF3QixFQUFDLE1BQU0sRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFDL0QsTUFBTSxVQUFVLEdBQUcsTUFBTSxzQkFBWSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMvRCxLQUFLLEdBQUcsTUFBQSxVQUFVLENBQUMsQ0FBQyxDQUFDLDBDQUFFLEtBQUssQ0FBQztRQUU3QixJQUFJLEdBQUc7WUFDTCxLQUFLLEVBQUUsS0FBSztZQUNaLE9BQU8sRUFBRSwrQ0FBK0M7WUFDeEQsSUFBSSxFQUFFO2dCQUNKLFVBQVUsRUFBRSxLQUFLO2dCQUNqQixLQUFLLEVBQUUsS0FBSztnQkFDWixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDaEMsVUFBVSxFQUNSLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7b0JBQ25FLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsQ0FBQztvQkFDN0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUM7Z0JBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO2dCQUNwQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQzNELElBQUksRUFBRSxXQUFXO2FBQ2xCO1NBQ0YsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLEdBQUc7UUFDTCxLQUFLLEVBQUUsS0FBSztRQUNaLE9BQU8sRUFBRSwrQ0FBK0M7UUFDeEQsSUFBSSxFQUFFO1lBQ0osVUFBVSxFQUFFLENBQUMsRUFBRSxLQUFLLEVBQUUsQ0FBQztZQUN2QixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLFdBQVcsQ0FBQyxNQUFNO1lBQ3BDLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBQ0YsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUFwRlcsUUFBQSxxQkFBcUIseUJBb0ZoQztBQUdLLE1BQU0sWUFBWSxHQUFHLENBQzFCLE1BQWMsRUFDZCxLQUFVLEVBQ1YsT0FBWSxFQUNaLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsbUJBQW1CLENBQUMsQ0FBQztJQUM1QyxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUM7SUFDaEIsSUFBSSxLQUFLLENBQUMsTUFBTSxFQUFFO1FBQ2hCLE1BQU0sR0FBRyxJQUFBLDBCQUFnQixFQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQztLQUN6QztJQUNELElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQztJQUNoQixJQUFJLEtBQUssQ0FBQyxNQUFNLEVBQUU7UUFDaEIsTUFBTSxtQ0FBUSxNQUFNLEtBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxNQUFNLEdBQUUsQ0FBQztLQUM5QztJQUNELElBQUksS0FBSyxDQUFDLE9BQU8sRUFBRTtRQUNqQixNQUFNLG1DQUFRLE1BQU0sS0FBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU8sR0FBRSxDQUFDO0tBQ2hEO0lBQ0QsSUFBSSxRQUFRLEdBQUcsSUFBQSwwQkFBa0IsRUFBQyxNQUFNLEVBQUUsTUFBTSxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFDMUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxhQUFRLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQ3BELElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztJQUNkLElBQUksVUFBVSxJQUFJLFVBQVUsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1FBQ3ZDLElBQUksYUFBYSxHQUFHLElBQUEsMEJBQWtCLEVBQUMsTUFBTSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQyxDQUFDO1FBQ3pFLE1BQU0sVUFBVSxHQUFHLE1BQU0sYUFBUSxDQUFDLFNBQVMsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUUzRCxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQztRQUM1QixJQUFJLElBQUksR0FBRztZQUNULE9BQU8sRUFBRSwrQkFBK0I7WUFDeEMsSUFBSSxFQUFFO2dCQUNKLFVBQVUsRUFBRSxLQUFLO2dCQUNqQixLQUFLLEVBQUUsS0FBSztnQkFDWixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQy9CLFdBQVcsRUFBRSxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQztnQkFDaEMsVUFBVSxFQUNSLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUMsR0FBRyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUM7b0JBQ25FLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsQ0FBQztvQkFDN0MsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLENBQUM7Z0JBQzdDLGdCQUFnQixFQUFFLFVBQVUsQ0FBQyxNQUFNO2dCQUNuQyxRQUFRLEVBQUUsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7Z0JBQzNELElBQUksRUFBRSxVQUFVO2FBQ2pCO1NBQ0YsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFDRCxJQUFJLElBQUksR0FBRztRQUNULE9BQU8sRUFBRSwrQkFBK0I7UUFDeEMsSUFBSSxFQUFFO1lBQ0osVUFBVSxFQUFFLENBQUMsRUFBRSxLQUFLLEVBQUUsQ0FBQztZQUN2QixXQUFXLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUM7WUFDL0IsV0FBVyxFQUFFLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO1lBQ2hDLFVBQVUsRUFDUixJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDO2dCQUNuRSxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQyxHQUFHLENBQUM7Z0JBQzdDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQzdDLGdCQUFnQixFQUFFLFVBQVUsQ0FBQyxNQUFNO1lBQ25DLFFBQVEsRUFBRSxLQUFLLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQztZQUMzRCxJQUFJLEVBQUUsRUFBRTtTQUNUO0tBQ0YsQ0FBQztJQUNGLE9BQU8sSUFBSSxDQUFDO0FBQ2QsQ0FBQyxDQUFBLENBQUM7QUEzRFcsUUFBQSxZQUFZLGdCQTJEdkI7QUFFSyxNQUFNLGtCQUFrQixHQUFHLENBQ2hDLE1BQWMsRUFDZCxNQUFjLEVBQ2QsTUFBVyxFQUNYLFdBQWdCLEVBQ2hCLEtBQWMsRUFDZCxFQUFFO0lBRUYsSUFBSSxRQUFRLEdBQUcsRUFBRSxDQUFDO0lBQ2xCLFFBQVEsR0FBRztRQUNULEdBQUcsUUFBUTtRQUNYLEVBQUUsTUFBTSxFQUFFLEVBQUUsUUFBUSxFQUFFLE1BQU0sRUFBRSxFQUFFO1FBQ2hDO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLFVBQVUsRUFBRSxFQUFFLGFBQWEsRUFBRSxRQUFRLEVBQUUsRUFBRTtnQkFDaEQsSUFBSSxFQUFFLE1BQU07Z0JBQ1osUUFBUSxFQUFFO29CQUNSLEVBQUUsTUFBTSxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsS0FBSyxFQUFFLENBQUMsTUFBTSxFQUFFLFlBQVksQ0FBQyxFQUFFLEVBQUUsRUFBRTtpQkFDM0Q7Z0JBQ0QsRUFBRSxFQUFFLFNBQVM7YUFDZDtTQUNGO1FBQ0QsRUFBRSxPQUFPLEVBQUUsVUFBVSxFQUFFO1FBRXZCO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLElBQUksRUFBRSxVQUFVO2dCQUNoQixHQUFHLEVBQUUsRUFBRSxPQUFPLEVBQUUsRUFBRSxXQUFXLEVBQUUsY0FBYyxFQUFFLEVBQUU7Z0JBQ2pELFFBQVEsRUFBRTtvQkFDUjt3QkFDRSxNQUFNLEVBQUU7NEJBQ04sS0FBSyxFQUFFO2dDQUNMLElBQUksRUFBRTtvQ0FDSixFQUFFLEdBQUcsRUFBRSxDQUFDLFFBQVEsRUFBRSxTQUFTLENBQUMsRUFBRTtvQ0FDOUIsRUFBRSxHQUFHLEVBQUUsQ0FBQyxRQUFRLEVBQUUsSUFBSSxDQUFDLEVBQUU7b0NBQ3pCLEVBQUUsR0FBRyxFQUFFLENBQUMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxFQUFFO2lDQUM3Qjs2QkFDRjt5QkFDRjtxQkFDRjtpQkFDRjtnQkFDRCxFQUFFLEVBQUUsU0FBUzthQUNkO1NBQ0Y7UUFDRDtZQUNFLE9BQU8sRUFBRTtnQkFDUCxHQUFHLEVBQUUsRUFBRSxXQUFXLEVBQUUsRUFBRSxhQUFhLEVBQUUsb0JBQW9CLEVBQUUsRUFBRTtnQkFDN0QsSUFBSSxFQUFFLFVBQVU7Z0JBQ2hCLFFBQVEsRUFBRTtvQkFDUixFQUFFLE1BQU0sRUFBRSxFQUFFLE9BQU8sRUFBRSxFQUFFLEtBQUssRUFBRSxDQUFDLE1BQU0sRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLEVBQUU7aUJBQzVEO2dCQUNELEVBQUUsRUFBRSxTQUFTO2FBQ2Q7U0FDRjtRQUNEO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLFdBQVcsRUFBRSxvQkFBb0IsRUFBRTtnQkFDMUMsSUFBSSxFQUFFLE1BQU07Z0JBQ1osUUFBUSxFQUFFO29CQUNSLEVBQUUsTUFBTSxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsS0FBSyxFQUFFLENBQUMsWUFBWSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsRUFBRTtpQkFDbEU7Z0JBQ0QsRUFBRSxFQUFFLE1BQU07YUFDWDtTQUNGO1FBQ0Q7WUFDRSxVQUFVLEVBQUU7Z0JBQ1YsT0FBTyxFQUFFO29CQUNQLEtBQUssRUFBRTt3QkFDTCxFQUFFLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLEtBQUssRUFBRSxVQUFVLEVBQUUsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDdkMsSUFBSSxFQUFFLElBQUk7d0JBQ1YsSUFBSSxFQUFFLEtBQUs7cUJBQ1o7aUJBQ0Y7YUFDRjtTQUNGO1FBRUQ7WUFFRSxNQUFNLEVBQUU7Z0JBQ04sR0FBRyxFQUFFO29CQUNILEVBQUUsc0JBQXNCLEVBQUUsUUFBUSxFQUFFO29CQUNwQzt3QkFDRSxJQUFJLEVBQUUsQ0FBQyxFQUFFLHNCQUFzQixFQUFFLFNBQVMsRUFBRSxFQUFFLEVBQUUsc0JBQXNCLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztxQkFDdEY7aUJBQ0Y7YUFDRjtTQUNGO1FBQ0Q7WUFDRSxPQUFPLEVBQUU7Z0JBQ1AsR0FBRyxFQUFFLEVBQUUsV0FBVyxFQUFFLEVBQUUsYUFBYSxFQUFFLGtCQUFrQixFQUFFLEVBQUU7Z0JBQzNELElBQUksRUFBRSxPQUFPO2dCQUNiLFFBQVEsRUFBRTtvQkFDUixFQUFFLE1BQU0sRUFBRSxFQUFFLE9BQU8sRUFBRSxFQUFFLEtBQUssRUFBRSxDQUFDLE1BQU0sRUFBRSxhQUFhLENBQUMsRUFBRSxFQUFFLEVBQUU7aUJBQzVEO2dCQUNELEVBQUUsRUFBRSxrQkFBa0I7YUFDdkI7U0FDRjtRQUNEO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLFdBQVcsRUFBRSxFQUFFLGFBQWEsRUFBRSxvQkFBb0IsRUFBRSxFQUFFO2dCQUM3RCxJQUFJLEVBQUUsT0FBTztnQkFDYixRQUFRLEVBQUU7b0JBQ1IsRUFBRSxNQUFNLEVBQUUsRUFBRSxPQUFPLEVBQUUsRUFBRSxLQUFLLEVBQUUsQ0FBQyxNQUFNLEVBQUUsYUFBYSxDQUFDLEVBQUUsRUFBRSxFQUFFO2lCQUM1RDtnQkFDRCxFQUFFLEVBQUUsVUFBVTthQUNmO1NBQ0Y7UUFDRDtZQUNFLE9BQU8sRUFBRTtnQkFDUCxJQUFJLEVBQUUsVUFBVTtnQkFDaEIsR0FBRyxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsV0FBVyxFQUFFLGNBQWMsRUFBRSxFQUFFO2dCQUNqRCxRQUFRLEVBQUU7b0JBQ1I7d0JBQ0UsTUFBTSxFQUFFOzRCQUNOLEtBQUssRUFBRTtnQ0FDTCxJQUFJLEVBQUU7b0NBQ0osRUFBRSxHQUFHLEVBQUUsQ0FBQyxRQUFRLEVBQUUsU0FBUyxDQUFDLEVBQUU7b0NBQzlCLEVBQUUsR0FBRyxFQUFFLENBQUMsUUFBUSxFQUFFLElBQUksQ0FBQyxFQUFFO2lDQUMxQjs2QkFDRjt5QkFDRjtxQkFDRjtpQkFDRjtnQkFDRCxFQUFFLEVBQUUsVUFBVTthQUNmO1NBQ0Y7UUFDRDtZQUNFLE9BQU8sRUFBRTtnQkFDUCxJQUFJLEVBQUUsWUFBWTtnQkFDbEIsR0FBRyxFQUFFLEVBQUUsVUFBVSxFQUFFLHNCQUFzQixFQUFFO2dCQUMzQyxRQUFRLEVBQUU7b0JBQ1IsRUFBRSxNQUFNLEVBQUUsRUFBRSxLQUFLLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxjQUFjLEVBQUUsY0FBYyxDQUFDLEVBQUUsRUFBRSxFQUFFO29CQUNoRSxFQUFFLE9BQU8sRUFBRSxXQUFXLEVBQUU7b0JBQ3hCLEVBQUUsTUFBTSxFQUFFLEVBQUUsS0FBSyxFQUFFLEVBQUUsR0FBRyxFQUFFLENBQUMsY0FBYyxFQUFFLGNBQWMsQ0FBQyxFQUFFLEVBQUUsRUFBRTtpQkFDakU7Z0JBQ0QsRUFBRSxFQUFFLGNBQWM7YUFDbkI7U0FDRjtRQUNELEVBQUUsT0FBTyxFQUFFLGVBQWUsRUFBRTtRQUM1QjtZQUNFLE9BQU8sRUFBRTtnQkFDUCxJQUFJLEVBQUUsT0FBTztnQkFDYixHQUFHLEVBQUUsRUFBRSxNQUFNLEVBQUUsbUJBQW1CLEVBQUU7Z0JBQ3BDLFFBQVEsRUFBRTtvQkFDUixFQUFFLE1BQU0sRUFBRSxFQUFFLEtBQUssRUFBRSxFQUFFLEdBQUcsRUFBRSxDQUFDLFVBQVUsRUFBRSxXQUFXLENBQUMsRUFBRSxFQUFFLEVBQUU7b0JBQ3pELEVBQUUsT0FBTyxFQUFFLFFBQVEsRUFBRTtvQkFDckIsRUFBRSxNQUFNLEVBQUUsRUFBRSxLQUFLLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxXQUFXLEVBQUUsVUFBVSxDQUFDLEVBQUUsRUFBRSxFQUFFO2lCQUMxRDtnQkFDRCxFQUFFLEVBQUUsVUFBVTthQUNmO1NBQ0Y7UUFFRDtZQUNFLFFBQVEsRUFBRTtnQkFDUixLQUFLLEVBQUUsQ0FBQztnQkFDUixRQUFRLEVBQUUsQ0FBQztnQkFDWCxTQUFTLEVBQUUsRUFBRSxTQUFTLEVBQUUsWUFBWSxFQUFFO2dCQUN0QyxRQUFRLEVBQUUsQ0FBQztnQkFDWCxlQUFlLEVBQUUsQ0FBQztnQkFDbEIsTUFBTSxFQUFFLENBQUM7Z0JBQ1QsWUFBWSxFQUFFLENBQUM7Z0JBQ2YsR0FBRyxFQUFFLENBQUM7Z0JBQ04sU0FBUyxFQUFFLENBQUMsRUFBRSxTQUFTLEVBQUUsQ0FBQztnQkFFMUIsT0FBTyxFQUFFO29CQUNQLEtBQUssRUFBRSxnQkFBZ0I7b0JBQ3ZCLE9BQU8sRUFBRSxDQUFDO29CQUNWLFVBQVUsRUFBRSxFQUFFLEtBQUssRUFBRSxXQUFXLEVBQUU7b0JBQ2xDLFVBQVUsRUFBRSxxQkFBcUI7b0JBQ2pDLElBQUksRUFBRSxlQUFlO29CQUNyQixVQUFVLEVBQUUscUJBQXFCO29CQUNqQyxVQUFVLEVBQUUsRUFBRSxTQUFTLEVBQUUscUJBQXFCLEVBQUU7b0JBQ2hELFdBQVcsRUFBRSxzQkFBc0I7b0JBQ25DLE9BQU8sRUFBRSxrQkFBa0I7b0JBQzNCLEdBQUcsRUFBRSxjQUFjO29CQUNuQixTQUFTLEVBQUUsb0JBQW9CO29CQUMvQixVQUFVLEVBQUUsMkJBQTJCO29CQUN2QyxZQUFZLEVBQUUscUNBQXFDO29CQUNuRCxNQUFNLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyxvQkFBb0IsRUFBRSxDQUFDLENBQUMsRUFBRTtvQkFDbkQsUUFBUSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsMEJBQTBCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7b0JBQzNELFlBQVksRUFBRSx1QkFBdUI7b0JBQ3JDLFlBQVksRUFBRSx1QkFBdUI7b0JBQ3JDLGVBQWUsRUFBRSwwQkFBMEI7b0JBQzNDLE9BQU8sRUFBRSxrQkFBa0I7b0JBQzNCLGNBQWMsRUFBRTt3QkFDZCxlQUFlLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQywwQkFBMEIsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFFbEUsaUJBQWlCLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyw0QkFBNEIsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDdEUsWUFBWSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsdUJBQXVCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7d0JBQzVELE9BQU8sRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUNsRCxpQkFBaUIsRUFBRSxFQUFFLElBQUksRUFBRSxpQkFBaUIsRUFBRTt3QkFDOUMsS0FBSyxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsZ0JBQWdCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7d0JBQzlDLFVBQVUsRUFBRTs0QkFDVixTQUFTLEVBQUU7Z0NBQ1Q7b0NBQ0UsT0FBTyxFQUFFO3dDQUNQOzRDQUNFLE9BQU8sRUFBRTtnREFDUCxFQUFFLFlBQVksRUFBRSxDQUFDLDBCQUEwQixFQUFFLENBQUMsQ0FBQyxFQUFFO2dEQUNqRCxDQUFDOzZDQUNGO3lDQUNGO3dDQUNELEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRTtxQ0FDZjtpQ0FDRjtnQ0FDRDtvQ0FDRSxPQUFPLEVBQUU7d0NBQ1AsRUFBRSxTQUFTLEVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsb0JBQW9CLEVBQUUsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxFQUFFO3dDQUN4RSxFQUFFLEdBQUcsSUFBSSxHQUFHLEVBQUU7cUNBQ2Y7aUNBQ0Y7NkJBQ0Y7eUJBQ0Y7cUJBRUY7b0JBQ0QsT0FBTyxFQUFFO3dCQUNQLE1BQU0sRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLGVBQWUsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDOUMsUUFBUSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsb0JBQW9CLEVBQUUsQ0FBQyxDQUFDLEVBQUU7d0JBQ3JELFFBQVEsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLG9CQUFvQixFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUNyRCxNQUFNLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyxrQkFBa0IsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDakQsR0FBRyxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsZUFBZSxFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUMzQyxVQUFVLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyxzQkFBc0IsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDekQsY0FBYyxFQUFFLHlCQUF5QjtxQkFDMUM7b0JBQ0QsWUFBWSxFQUFFO3dCQUNaLE1BQU0sRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLHVCQUF1QixFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUN0RCxRQUFRLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyw0QkFBNEIsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDN0QsUUFBUSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsNEJBQTRCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7d0JBQzdELE1BQU0sRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLDBCQUEwQixFQUFFLENBQUMsQ0FBQyxFQUFFO3dCQUN6RCxHQUFHLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyx1QkFBdUIsRUFBRSxDQUFDLENBQUMsRUFBRTt3QkFDbkQsVUFBVSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsOEJBQThCLEVBQUUsQ0FBQyxDQUFDLEVBQUU7d0JBQ2pFLFlBQVksRUFBRSx1QkFBdUI7cUJBQ3RDO29CQUNELFNBQVMsRUFBRTt3QkFDVCxLQUFLLEVBQUU7NEJBQ0wsRUFBRSxFQUFFO2dDQUNGLElBQUksRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsb0JBQW9CLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7NkJBQ3ZEOzRCQUNELElBQUksRUFBRSxJQUFJOzRCQUNWLElBQUksRUFBRSxLQUFLO3lCQUNaO3FCQUNGO29CQUNELE9BQU8sRUFBRTt3QkFDUCxLQUFLLEVBQUU7NEJBQ0wsRUFBRSxFQUFFO2dDQUNGLElBQUksRUFBRSxDQUFDLEVBQUUsR0FBRyxFQUFFLENBQUMsa0JBQWtCLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7NkJBQ3JEOzRCQUNELElBQUksRUFBRSxJQUFJOzRCQUNWLElBQUksRUFBRSxLQUFLO3lCQUNaO3FCQUNGO2lCQUNGO2FBQ0Y7U0FDRjtLQUNGLENBQUM7SUFDRixJQUFJLE1BQU0sQ0FBQyxJQUFJLEVBQUUsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFO1FBQzVCLFFBQVEsR0FBRztZQUNULEdBQUcsUUFBUTtZQUNYO2dCQUNFLE1BQU0sRUFBRTtvQkFDTixHQUFHLEVBQUU7d0JBQ0gsRUFBRSxlQUFlLEVBQUUsRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBRSxHQUFHLEVBQUUsRUFBRTtxQkFDdkQ7aUJBQ0Y7YUFDRjtTQUNGLENBQUM7S0FDSDtJQUNELElBQUksTUFBTSxDQUFDLE1BQU0sS0FBSyxNQUFNLEVBQUU7UUFDNUIsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLElBQUksTUFBTSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLEVBQUU7WUFDbkQsTUFBTSxDQUFDLE9BQU8sR0FBRyxDQUFDLENBQUMsQ0FBQztTQUNyQjtRQUNELFFBQVEsR0FBRyxDQUFDLEdBQUcsUUFBUSxFQUFFLEVBQUUsS0FBSyxFQUFFLEVBQUUsU0FBUyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7S0FDNUU7SUFFRCxJQUFJLE1BQU0sQ0FBQyxNQUFNLEtBQUssT0FBTyxFQUFFO1FBQzdCLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxJQUFJLE1BQU0sQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxFQUFFO1lBQ25ELE1BQU0sQ0FBQyxPQUFPLEdBQUcsQ0FBQyxDQUFDLENBQUM7U0FDckI7UUFDRCxRQUFRLEdBQUcsQ0FBQyxHQUFHLFFBQVEsRUFBRSxFQUFFLEtBQUssRUFBRSxFQUFFLFVBQVUsRUFBRSxNQUFNLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDO0tBQzdFO0lBRUQsSUFBSSxLQUFLLEVBQUU7UUFDVCxRQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsTUFBTSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUM7S0FDcEM7SUFDRCxJQUFJLFdBQVcsRUFBRTtRQUNmLElBQUksV0FBVyxDQUFDLElBQUk7WUFBRSxRQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxXQUFXLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFDO1FBQ3pFLElBQUksV0FBVyxDQUFDLEtBQUs7WUFBRSxRQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsTUFBTSxFQUFFLE1BQU0sQ0FBQyxXQUFXLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0tBQzdFO0lBRUQsT0FBTyxRQUFRLENBQUM7QUFDbEIsQ0FBQyxDQUFDO0FBbFNXLFFBQUEsa0JBQWtCLHNCQWtTN0I7QUFHSyxNQUFNLGtCQUFrQixHQUFHLENBQ2hDLEtBQWEsRUFDYixXQUFnQixFQUNoQixLQUFjLEVBQ2QsRUFBRTtJQUVGLElBQUksUUFBUSxHQUFHLEVBQUUsQ0FBQztJQUNsQixRQUFRLEdBQUc7UUFDVCxFQUFFLE1BQU0sRUFBRSxFQUFFLEtBQUssRUFBRSxFQUFFO1FBQ3JCO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLFdBQVcsRUFBRSxFQUFFLGFBQWEsRUFBRSxTQUFTLEVBQUUsRUFBRTtnQkFDbEQsSUFBSSxFQUFFLE9BQU87Z0JBQ2IsUUFBUSxFQUFFO29CQUNSLEVBQUUsTUFBTSxFQUFFLEVBQUUsT0FBTyxFQUFFLEVBQUUsS0FBSyxFQUFFLENBQUMsTUFBTSxFQUFFLGFBQWEsQ0FBQyxFQUFFLEVBQUUsRUFBRTtpQkFDNUQ7Z0JBQ0QsRUFBRSxFQUFFLFNBQVM7YUFDZDtTQUNGO1FBQ0Q7WUFDRSxRQUFRLEVBQUU7Z0JBQ1IsR0FBRyxFQUFFLENBQUM7Z0JBQ04sTUFBTSxFQUFFLENBQUM7Z0JBQ1QsUUFBUSxFQUFFLEVBQUUsWUFBWSxFQUFFLENBQUMsbUJBQW1CLEVBQUUsQ0FBQyxDQUFDLEVBQUU7Z0JBQ3BELFFBQVEsRUFBRSxFQUFFLFlBQVksRUFBRSxDQUFDLG1CQUFtQixFQUFFLENBQUMsQ0FBQyxFQUFFO2dCQUNwRCxNQUFNLEVBQUUsRUFBRSxZQUFZLEVBQUUsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDLENBQUMsRUFBRTtnQkFDaEQsV0FBVyxFQUFFLENBQUM7Z0JBQ2QsSUFBSSxFQUFFLENBQUM7Z0JBQ1AsU0FBUyxFQUFFLENBQUM7YUFDYjtTQUNGO0tBQ0YsQ0FBQztJQUNGLFFBQVEsR0FBRyxDQUFDLEdBQUcsUUFBUSxFQUFFLEVBQUUsS0FBSyxFQUFFLEVBQUUsU0FBUyxFQUFFLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDO0lBRS9ELElBQUksS0FBSyxFQUFFO1FBQ1QsUUFBUSxDQUFDLElBQUksQ0FBQyxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsQ0FBQyxDQUFDO0tBQ3BDO0lBQ0QsSUFBSSxXQUFXLEVBQUU7UUFDZixJQUFJLFdBQVcsQ0FBQyxJQUFJO1lBQUUsUUFBUSxDQUFDLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUN6RSxJQUFJLFdBQVcsQ0FBQyxLQUFLO1lBQUUsUUFBUSxDQUFDLElBQUksQ0FBQyxFQUFFLE1BQU0sRUFBRSxNQUFNLENBQUMsV0FBVyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQztLQUM3RTtJQUVELE9BQU8sUUFBUSxDQUFDO0FBQ2xCLENBQUMsQ0FBQztBQTNDVyxRQUFBLGtCQUFrQixzQkEyQzdCIn0=