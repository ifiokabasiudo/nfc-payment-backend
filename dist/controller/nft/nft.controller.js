"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.getMyAllBids = exports.getBidHistory = exports.getAuctionDetails = exports.getArtWorkDetails = exports.getTrendingNFT = exports.getAllArtWork = exports.browseByBookmarkedNFT = exports.browseByCollection = exports.getNFTHistory = exports.getOwnersHistory = exports.bookmarkNFT = exports.likeNFT = exports.uploadToIPFS = exports.getUserAllOwnedNFT = exports.getUserCreatedArtWork = exports.getMyAllCreatedArtWork = exports.getMyAllArtWork = exports.burnNFT = exports.stopArtWorkSale = exports.editArtWork = exports.addArtWork = void 0;
const logger_1 = require("../../config/logger");
const user_1 = __importDefault(require("../../model/user"));
const nftRepo = __importStar(require("../../repository/nft/nft.repo"));
const express_validator_1 = require("express-validator");
const fs_1 = __importDefault(require("fs"));
const utility_1 = require("../../utils/utility");
const mongoose_1 = __importDefault(require("mongoose"));
const jwt_auth_1 = __importDefault(require("../../service/jwt_auth/jwt_auth"));
const auth = new jwt_auth_1.default();
const addArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> addArtWork()`);
    try {
        const { id } = req.currentUser;
        const result = yield nftRepo.addArtWork(id, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        // return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< addArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.addArtWork = addArtWork;
const editArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> editArtWork()`);
    const { id } = req.currentUser;
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid User Id");
    }
    try {
        const result = yield nftRepo.editArtWork(id, req.params.nftid, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.editArtWork = editArtWork;
const stopArtWorkSale = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> stopArtWorkSale()`);
    const { id } = req.currentUser;
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid User Id");
    }
    try {
        const result = yield nftRepo.stopArtWorkSale(id, req.params.nftid);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< stopArtWorkSale() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.stopArtWorkSale = stopArtWorkSale;
const burnNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> stopArtWorkSale()`);
    const { id } = req.currentUser;
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid User Id");
    }
    try {
        const result = yield nftRepo.burnNFT(id, req.params.nftid);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< stopArtWorkSale() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.burnNFT = burnNFT;
const getMyAllArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyAllArtWork()`);
    const { id } = req.currentUser;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.getMyAllArtWork(id, req.query, options, false);
        //return res.status(201).json({ data: result });
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getMyAllArtWork = getMyAllArtWork;
const getMyAllCreatedArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyAllArtWork()`);
    const { id } = req.currentUser;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.getMyAllArtWork(id, req.query, options, true);
        //return res.status(201).json({ data: result });
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getMyAllCreatedArtWork = getMyAllCreatedArtWork;
const getUserCreatedArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyAllArtWork()`);
    const id = req.params.userid;
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid User Id");
    }
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.getMyAllArtWork(id, req.query, options, true);
        //return res.status(201).json({ data: result });
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getUserCreatedArtWork = getUserCreatedArtWork;
const getUserAllOwnedNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyAllArtWork()`);
    const id = req.params.userid;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid User Id");
    }
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.getMyAllArtWork(id, req.query, options, false);
        //return res.status(201).json({ data: result });
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getUserAllOwnedNFT = getUserAllOwnedNFT;
const uploadToIPFS = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> addArtWork()`);
    try {
        if (!req.body.title) {
            return (0, utility_1.badRequestError)(res, "Title is Required");
        }
        if (!req.body.description) {
            return (0, utility_1.badRequestError)(res, "Description is Required");
        }
        if (!req.body.nftCategory) {
            return (0, utility_1.badRequestError)(res, "Nft Category is Required");
        }
        if (!req.body.properties) {
            return (0, utility_1.badRequestError)(res, "Properties is Required");
        }
        const files = req.files;
        files.map((file) => {
            if (file.mimetype !== "image/webp" &&
                file.mimetype !== "image/jpeg" &&
                file.mimetype !== "image/gif" &&
                file.mimetype !== "image/png" &&
                file.mimetype !== "image/jpg" &&
                file.mimetype !== "video/mp4" &&
                file.mimetype !== "audio/mp3" &&
                file.mimetype !== "application/pdf" &&
                file.mimetype !== "audio/mpeg") {
                fs_1.default.unlink(file.path, () => {
                    console.log("successfully Deleted");
                });
                return (0, utility_1.badRequestError)(res, "Only webp, jpeg, gif, png, mp4, mp3, mpeg, pdf");
            }
        });
        const { id } = req.currentUser;
        const result = yield nftRepo.uploadToIPFS(id, req.body, req.files);
        if (result.error) {
            files.map((file) => {
                fs_1.default.unlink(file.path, () => {
                    console.log("successfully Deleted");
                });
            });
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        console.log(result.data);
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< addArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.uploadToIPFS = uploadToIPFS;
const likeNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> likeArtWork()`);
    const { id } = req.currentUser;
    if (!mongoose_1.default.Types.ObjectId.isValid(req.params.nftid)) {
        return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
    }
    try {
        const result = yield nftRepo.likeNFT(id, req.params.nftid);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< likeArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.likeNFT = likeNFT;
const bookmarkNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> likeArtWork()`);
    const { id } = req.currentUser;
    const errors = (0, express_validator_1.validationResult)(req);
    if (!mongoose_1.default.Types.ObjectId.isValid(req.params.nftid)) {
        return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
    }
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.bookmarkNFT(id, req.params.nftid);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< likeArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.bookmarkNFT = bookmarkNFT;
/* export const purchaseArtWork = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> purchaseArtWork()`);
  const { id } = req.currentUser;

  try {
    const result = await nftRepo.purchaseArtWork(id, req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);

  } catch (error) {

    logger.log(level.error, `<< purchaseArtWork() error=${error}`);
    serverError(res, error);
  }
}; */
const getOwnersHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getOwnersHistory()`);
    const nftId = req.params.nftid;
    if (!mongoose_1.default.Types.ObjectId.isValid(nftId)) {
        return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
    }
    try {
        const result = yield nftRepo.getOwnersHistory(nftId);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getOwnersHistory() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getOwnersHistory = getOwnersHistory;
const getNFTHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getNFTHistory()`);
    const nftId = req.params.nftid;
    if (!mongoose_1.default.Types.ObjectId.isValid(nftId)) {
        return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
    }
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        const result = yield nftRepo.getNFTHistory(nftId, req.query, options);
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getNFTHistory() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getNFTHistory = getNFTHistory;
const browseByCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> browseByCollection()`);
    const id = req.params.collectionid;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, utility_1.badRequestError)(res, "Invalid Collection Id");
    }
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.browseByCollection(id, req.query, options);
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllArtWork() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.browseByCollection = browseByCollection;
const browseByBookmarkedNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> browseByBookmarkedNFT()`);
    const { id } = req.currentUser;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield nftRepo.browseByBookmarkedNFT(id, req.query, options);
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< browseByBookmarkedNFT() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.browseByBookmarkedNFT = browseByBookmarkedNFT;
const getAllArtWork = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getAllWithoutUserIdArtWork()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    if (req.headers["authorization"] === undefined ||
        !req.headers["authorization"] ||
        req.headers["authorization"].trim() === "") {
        const errors = (0, express_validator_1.validationResult)(req);
        try {
            if (!errors.isEmpty()) {
                return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
            }
            const result = yield nftRepo.getAllWithoutUserIdArtWork(req.query, options);
            if (result.error) {
                return (0, utility_1.badRequestError)(res, result.message);
            }
            // return res.status(201).json({ data: result });
            return (0, utility_1.successfulRequest)(res, Object(result));
        }
        catch (error) {
            logger_1.logger.log(logger_1.level.error, `<< getAllWithoutUserIdArtWork() error=${error}`);
            (0, utility_1.serverError)(res, error);
        }
    }
    else {
        const authorization = req.headers["authorization"];
        const tokenSplitBy = " ";
        if (authorization) {
            let token = authorization.split(tokenSplitBy);
            let length = token.length;
            const tokenLength = 2;
            if (length == tokenLength && token[0].toLowerCase() === "bearer") {
                let accessToken = token[1];
                const errors = (0, express_validator_1.validationResult)(req);
                try {
                    if (!errors.isEmpty()) {
                        return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
                    }
                    const userData = yield auth.verifyToken(accessToken);
                    logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                    const [userDoc] = yield user_1.default.find({ email: userData.email });
                    if (userDoc && userDoc.status.toString() === "ACTIVE") {
                        const result = yield nftRepo.getAllArtWork(userDoc.id, req.query, options); /*  */
                        if (result.error) {
                            return (0, utility_1.badRequestError)(res, result.message);
                        }
                        // return res.status(201).json({ data: result });
                        return (0, utility_1.successfulRequest)(res, Object(result));
                    }
                }
                catch (error) {
                    if (error.toString().includes("jwt expired")) {
                        //res.status(410).json({ error: { message: "Token is expired" } });
                        res.status(410).json({ statuscode: 410, body: "", message: "Token is expired" });
                    }
                    logger_1.logger.log(logger_1.level.error, `appAuthMiddleware ${error}`);
                }
                (0, utility_1.authError)(res);
            }
        }
    }
});
exports.getAllArtWork = getAllArtWork;
const getTrendingNFT = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getAllWithoutUserIdArtWork()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const errors = (0, express_validator_1.validationResult)(req);
    if (req.headers["authorization"] === undefined ||
        !req.headers["authorization"] ||
        req.headers["authorization"].trim() === "") {
        try {
            if (!errors.isEmpty()) {
                return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
            }
            const result = yield nftRepo.getTrendingArtWork(null, req.query, options);
            if (result.error) {
                return (0, utility_1.badRequestError)(res, result.message);
            }
            // return res.status(201).json({ data: result });
            return (0, utility_1.successfulRequest)(res, Object(result));
        }
        catch (error) {
            logger_1.logger.log(logger_1.level.error, `<< getAllWithoutUserIdArtWork() error=${error}`);
            (0, utility_1.serverError)(res, error);
        }
    }
    else {
        const authorization = req.headers["authorization"];
        const tokenSplitBy = " ";
        if (authorization) {
            let token = authorization.split(tokenSplitBy);
            let length = token.length;
            const tokenLength = 2;
            if (length == tokenLength && token[0].toLowerCase() === "bearer") {
                let accessToken = token[1];
                const errors = (0, express_validator_1.validationResult)(req);
                try {
                    if (!errors.isEmpty()) {
                        return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
                    }
                    const userData = yield auth.verifyToken(accessToken);
                    logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                    const [userDoc] = yield user_1.default.find({ email: userData.email });
                    if (userDoc && userDoc.status.toString() === "ACTIVE") {
                        console.log(userDoc.id);
                        const result = yield nftRepo.getTrendingArtWork(userDoc.id, req.query, options);
                        if (result.error) {
                            return (0, utility_1.badRequestError)(res, result.message);
                        }
                        // return res.status(201).json({ data: result });
                        return (0, utility_1.successfulRequest)(res, Object(result));
                    }
                }
                catch (error) {
                    if (error.toString().includes("jwt expired")) {
                        //res.status(410).json({ error: { message: "Token is expired" } });
                        res.status(410).json({ statuscode: 410, body: "", message: "Token is expired" });
                    }
                    logger_1.logger.log(logger_1.level.error, `appAuthMiddleware ${error}`);
                }
                (0, utility_1.authError)(res);
            }
        }
    }
});
exports.getTrendingNFT = getTrendingNFT;
const getArtWorkDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getArtWorkDetails()`);
    if (!mongoose_1.default.Types.ObjectId.isValid(req.params.nftid)) {
        return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
    }
    if (req.headers["authorization"] === undefined ||
        !req.headers["authorization"]) {
        try {
            let filter = {};
            filter = Object.assign(Object.assign({}, filter), { _id: req.params.nftid });
            const result = yield nftRepo.getArtWorkDetails(filter);
            if (result.error) {
                return (0, utility_1.badRequestError)(res, result.message);
            }
            //const sellerOtherArtworks = await nftRepo.getSellerOtherArtworks(req.params.nftid);
            // return res.status(201).json({ data: { ...result, seller_other_artworks: sellerOtherArtworks } });
            //result.data.sellerOtherArtworks = sellerOtherArtworks
            return (0, utility_1.successfulRequest)(res, Object(result));
        }
        catch (error) {
            logger_1.logger.log(logger_1.level.error, `<< getArtWorkDetails() error=${error}`);
            (0, utility_1.serverError)(res, error);
        }
    }
    else {
        const authorization = req.headers["authorization"];
        const tokenSplitBy = " ";
        if (authorization) {
            let token = authorization.split(tokenSplitBy);
            let length = token.length;
            const tokenLength = 2;
            if (length == tokenLength && token[0].toLowerCase() === "bearer") {
                let accessToken = token[1];
                try {
                    const userData = yield auth.verifyToken(accessToken);
                    logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                    const [userDoc] = yield user_1.default.find({ email: userData.email });
                    if (userDoc && userDoc.status.toString() === "ACTIVE") {
                        let filter = {};
                        filter = Object.assign(Object.assign({}, filter), { _id: req.params.nftid, userId: userDoc.id });
                        const result = yield nftRepo.getArtWorkDetails(filter);
                        if (result.error) {
                            return (0, utility_1.badRequestError)(res, result.message);
                        }
                        //const sellerOtherArtworks = await nftRepo.getSellerOtherArtworks(req.params.nftid);
                        //return res.status(201).json({ data: { ...result } });
                        return (0, utility_1.successfulRequest)(res, Object(result));
                    }
                }
                catch (error) {
                    if (error.toString().includes("jwt expired")) {
                        res.status(410).json({ statuscode: 410, body: "", message: "Token is expired" });
                    }
                    else {
                        return (0, utility_1.badRequestError)(res, error.message);
                    }
                    logger_1.logger.log(logger_1.level.error, `appAuthMiddleware ${error}`);
                }
                (0, utility_1.authError)(res);
            }
        }
    }
});
exports.getArtWorkDetails = getArtWorkDetails;
const getAuctionDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getAuctionDetails()`);
    try {
        let filter = {};
        if (!mongoose_1.default.Types.ObjectId.isValid(req.params.nftid)) {
            return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
        }
        filter = Object.assign(Object.assign({}, filter), { _id: req.params.nftid });
        const result = yield nftRepo.getAuctionDetails(filter);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getAuctionDetails() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getAuctionDetails = getAuctionDetails;
const getBidHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getBidHistory()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        let filter = {};
        if (!mongoose_1.default.Types.ObjectId.isValid(req.params.nftid)) {
            return (0, utility_1.badRequestError)(res, "Invalid NFT Id");
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(req.params.auctionid)) {
            return (0, utility_1.badRequestError)(res, "Invalid Auction Id");
        }
        filter = Object.assign(Object.assign({}, filter), { nftId: req.params.nftid, auctionId: req.params.auctionid });
        const result = yield nftRepo.getBidHistory(filter, req.query, options);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getBidHistory() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getBidHistory = getBidHistory;
const getMyAllBids = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyAllBids()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    const { id } = req.currentUser;
    try {
        const result = yield nftRepo.getMyAllBids(id, req.query, options);
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyAllBids() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getMyAllBids = getMyAllBids;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0LmNvbnRyb2xsZXIuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJjb250cm9sbGVyL25mdC9uZnQuY29udHJvbGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLGdEQUFvRDtBQU1wRCw0REFBeUM7QUFDekMsdUVBQXlEO0FBQ3pELHlEQUFxRDtBQUNyRCw0Q0FBb0I7QUFFcEIsaURBTzZCO0FBQzdCLHdEQUErQjtBQUUvQiwrRUFBc0Q7QUFFdEQsTUFBTSxJQUFJLEdBQUcsSUFBSSxrQkFBTyxFQUFFLENBQUM7QUFJcEIsTUFBTSxVQUFVLEdBQUcsQ0FDeEIsR0FBNEIsRUFDNUIsR0FBYSxFQUNiLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsaUJBQWlCLENBQUMsQ0FBQztJQUMzQyxJQUFJO1FBRUYsTUFBTSxFQUFFLEVBQUUsRUFBRSxHQUFHLEdBQUcsQ0FBQyxXQUFXLENBQUM7UUFFL0IsTUFBTSxNQUFNLEdBQUcsTUFBTSxPQUFPLENBQUMsVUFBVSxDQUNyQyxFQUFFLEVBQ0YsR0FBRyxDQUFDLElBQUksQ0FDVCxDQUFDO1FBQ0YsSUFBSSxNQUFNLENBQUMsS0FBSyxFQUFFO1lBQ2hCLE9BQU8sSUFBQSx5QkFBZSxFQUFDLEdBQUcsRUFBRSxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUM7U0FDN0M7UUFDRCxpREFBaUQ7UUFDakQsT0FBTyxJQUFBLDJCQUFpQixFQUFDLEdBQUcsRUFBRSxNQUFNLENBQUMsQ0FBQTtLQUV0QztJQUFDLE9BQU8sS0FBSyxFQUFFO1FBQ2QsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsS0FBSyxFQUFFLHlCQUF5QixLQUFLLEVBQUUsQ0FBQyxDQUFDO1FBQzFELElBQUEscUJBQVcsRUFBQyxHQUFHLEVBQUUsS0FBSyxDQUFDLENBQUM7S0FDekI7QUFDSCxDQUFDLENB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