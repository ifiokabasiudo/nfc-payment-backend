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
exports.getUserCollection = exports.getAllUsersCollection = exports.likeCollection = exports.deleteCollection = exports.editCollection = exports.getMyCollection = exports.createCollection = void 0;
const logger_1 = require("../../config/logger");
const utility_1 = require("../../utils/utility");
const fs_1 = __importDefault(require("fs"));
const express_validator_1 = require("express-validator");
//import collectionModel from "../../model/collection";
const mongoose_1 = __importDefault(require("mongoose"));
const collectionRepo = __importStar(require("../../repository/collection/collection.repo"));
const jwt_auth_1 = __importDefault(require("../../service/jwt_auth/jwt_auth"));
const auth = new jwt_auth_1.default();
const user_1 = __importDefault(require("../../model/user"));
const createCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> createCollection()`);
    const { id } = req.currentUser;
    try {
        const file = req.file;
        if (file &&
            file.mimetype !== "image/webp" &&
            file.mimetype !== "image/jpeg" &&
            file.mimetype !== "image/png") {
            return (0, utility_1.badRequestError)(res, "Only webp, jpeg ,png");
        }
        if (!file) {
            return (0, utility_1.badRequestError)(res, "No file Found");
        }
        const result = yield collectionRepo.createCollection(id, req.body, req.file);
        if (result.error) {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< createCollection() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.createCollection = createCollection;
const getMyCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyCollection()`);
    const { id } = req.currentUser;
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    //const errors = validationResult(req);
    try {
        // if (!errors.isEmpty()) {
        //   return badRequestError(res, errors.array()[0].msg);
        // }
        const result = yield collectionRepo.getMyCollection1(req.query, options, id);
        //res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getMyCollection()`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getMyCollection = getMyCollection;
const editCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> editCollection()`);
    const { id } = req.currentUser;
    if (!mongoose_1.default.Types.ObjectId.isValid(req.params.collectionid)) {
        return (0, utility_1.badRequestError)(res, "Invalid Collection Id");
    }
    try {
        const file = req.file;
        if (file &&
            file.mimetype !== "image/webp" &&
            file.mimetype !== "image/jpeg" &&
            file.mimetype !== "image/png") {
            return (0, utility_1.badRequestError)(res, "Only webp, jpeg ,png");
        }
        const result = yield collectionRepo.editCollection(id, req.params.collectionid, req.body, req.file);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editCollection() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.editCollection = editCollection;
const deleteCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> deleteCollection()`);
    const { id } = req.currentUser;
    console.log(req.params.collectionid);
    try {
        const result = yield collectionRepo.deleteCollection(id, req.params.collectionid);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< deleteCollection() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.deleteCollection = deleteCollection;
const likeCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> likeCollection()`);
    const { id } = req.currentUser;
    try {
        const result = yield collectionRepo.likeCollection(id, req.params.collectionid);
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< likeCollection() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.likeCollection = likeCollection;
const getAllUsersCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyCollection()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    if (req.headers["authorization"] === undefined ||
        !req.headers["authorization"]) {
        const errors = (0, express_validator_1.validationResult)(req);
        try {
            if (!errors.isEmpty()) {
                return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
            }
            const result = yield collectionRepo.getAllUsersCollection(req.query, options);
            //res.status(201).json({ data: result });
            return (0, utility_1.successfulRequest)(res, Object(result));
        }
        catch (error) {
            logger_1.logger.log(logger_1.level.error, `<< getMyCollection()`);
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
                    console.log(authorization);
                    const userData = yield auth.verifyToken(accessToken);
                    logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                    const [userDoc] = yield user_1.default.find({ email: userData.email });
                    console.log(userDoc);
                    if (userDoc && userDoc.status.toString() === "ACTIVE") {
                        let query = Object.assign(Object.assign({}, req.query), { authUserId: userDoc.id });
                        const result = yield collectionRepo.getAllUsersCollection(query, options);
                        //return res.status(201).json({ data: result });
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
exports.getAllUsersCollection = getAllUsersCollection;
const getUserCollection = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getMyCollection()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    if (req.headers["authorization"] === undefined ||
        !req.headers["authorization"]) {
        try {
            let query = { collectionId: req.params.collectionid };
            const result = yield collectionRepo.getUserCollection(query);
            //res.status(201).json({ data: result });
            return (0, utility_1.successfulRequest)(res, Object(result));
        }
        catch (error) {
            logger_1.logger.log(logger_1.level.error, `<< getMyCollection()`);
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
                    console.log(authorization);
                    const userData = yield auth.verifyToken(accessToken);
                    logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                    const [userDoc] = yield user_1.default.find({ email: userData.email });
                    console.log(userDoc);
                    if (userDoc && userDoc.status.toString() === "ACTIVE") {
                        let query = { authUserId: userDoc.id, collectionId: req.params.collectionid };
                        const result = yield collectionRepo.getUserCollection(query);
                        //return res.status(201).json({ data: result });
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
exports.getUserCollection = getUserCollection;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5jb250cm9sbGVyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsiY29udHJvbGxlci9jb2xsZWN0aW9uL2NvbGxlY3Rpb24uY29udHJvbGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUNBLGdEQUFvRDtBQUNwRCxpREFPNkI7QUFDN0IsNENBQW9CO0FBQ3BCLHlEQUFxRDtBQUNyRCx1REFBdUQ7QUFDdkQsd0RBQStCO0FBRS9CLDRGQUE4RTtBQU85RSwrRUFBc0Q7QUFDdEQsTUFBTSxJQUFJLEdBQUcsSUFBSSxrQkFBTyxFQUFFLENBQUM7QUFDM0IsNERBQXlDO0FBRWxDLE1BQU0sZ0JBQWdCLEdBQUcsQ0FDOUIsR0FBNEIsRUFDNUIsR0FBYSxFQUNiLEVBQUU7SUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztJQUNqRCxNQUFNLEVBQUUsRUFBRSxFQUFFLEdBQUcsR0FBRyxDQUFDLFdBQVcsQ0FBQztJQUUvQixJQUFJO1FBQ0YsTUFBTSxJQUFJLEdBQVMsR0FBcUIsQ0FBQyxJQUFJLENBQUM7UUFDOUMsSUFDRSxJQUFJO1lBQ0osSUFBSSxDQUFDLFFBQVEsS0FBSyxZQUFZO1lBQzlCLElBQUksQ0FBQyxRQUFRLEtBQUssWUFBWTtZQUM5QixJQUFJLENBQUMsUUFBUSxLQUFLLFdBQVcsRUFDN0I7WUFDQSxPQUFPLElBQUEseUJBQWUsRUFBQyxHQUFHLEVBQUUsc0JBQXNCLENBQUMsQ0FBQztTQUNyRDtRQUNELElBQUksQ0FBQyxJQUFJLEVBQUU7WUFDVCxPQUFPLElBQUEseUJBQWUsRUFBQyxHQUFHLEVBQUUsZUFBZSxDQUFDLENBQUM7U0FDOUM7UUFDRCxNQUFNLE1BQU0sR0FBRyxNQUFNLGNBQWMsQ0FBQyxnQkFBZ0IsQ0FDbEQsRUFBRSxFQUNGLEdBQUcsQ0FBQyxJQUFJLEVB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