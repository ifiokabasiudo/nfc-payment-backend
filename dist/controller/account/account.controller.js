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
exports.getStatistics = exports.getTrendingUsers = exports.uploadCoverImage = exports.uploadProfile = exports.uploadAppeal = exports.uploadVoucherPic = exports.convert = exports.connectWallet = exports.rechargeUpdate = exports.editProfileNoPics = exports.uploadVoucher = exports.editProfile = exports.getUserDetails5 = exports.getAllDeposits = exports.getAllUsersEmail = exports.getAllUsers = exports.getUserDetails = exports.wa = exports.myAccount = exports.withdraw = exports.recharge = exports.bal = exports.tx = void 0;
const logger_1 = require("../../config/logger");
const accountRepo = __importStar(require("../../repository/account/account.repo"));
const collection_repo_1 = require("../../repository/collection/collection.repo");
const utility_1 = require("../../utils/utility");
const fs_1 = __importDefault(require("fs"));
const tx = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    logger_1.logger.log(logger_1.level.debug, `>> myAccount()`);
    try {
        let result;
        if ((_a = req === null || req === void 0 ? void 0 : req.body) === null || _a === void 0 ? void 0 : _a.id) {
            result = yield accountRepo.bal(req.body);
        }
        else {
            result = yield accountRepo.tx(req.body);
        }
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< myAccount() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.tx = tx;
const bal = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> myAccount()`);
    try {
        const result = yield accountRepo.bal(req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< myAccount() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.bal = bal;
const recharge = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    logger_1.logger.log(logger_1.level.debug, `>> myAccount()`);
    const { id } = req.currentUser;
    try {
        const result = yield accountRepo.recharge(id, req.body, (_b = req === null || req === void 0 ? void 0 : req.query) === null || _b === void 0 ? void 0 : _b.type);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< myAccount() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.recharge = recharge;
const withdraw = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    logger_1.logger.log(logger_1.level.debug, `>> withdraw()`);
    const { id } = req.currentUser;
    try {
        const result = yield accountRepo.withdraw(id, req.body, (_c = req === null || req === void 0 ? void 0 : req.query) === null || _c === void 0 ? void 0 : _c.type);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< withdraw() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.withdraw = withdraw;
const myAccount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> myAccount()`);
    const { id } = req.currentUser;
    const { contract_address } = req.query;
    try {
        const result = yield accountRepo.userAccount(id, contract_address);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< myAccount() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.myAccount = myAccount;
const wa = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> myAccount()`);
    try {
        const result = yield accountRepo.wa();
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< myAccount() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.wa = wa;
const getUserDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getUserDetails()`);
    try {
        const result = yield accountRepo.getUserProfile(req.query);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getUserDetails() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getUserDetails = getUserDetails;
const getAllUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getAllUsers()`);
    const { id, role } = req.currentUser;
    if (role != "SUPERADMIN") {
        return (0, utility_1.badRequestError)(res, "UNAUTHORIZED");
    }
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        const result = yield accountRepo.getAllUsers(req.query, options);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getAllUsers() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getAllUsers = getAllUsers;
const getAllUsersEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getAllUsers()`);
    const { id, role } = req.currentUser;
    if (role != "SUPERADMIN") {
        return (0, utility_1.badRequestError)(res, "UNAUTHORIZED");
    }
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        const result = yield accountRepo.getAllUsersEmail(req.query, options);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getAllUsers() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getAllUsersEmail = getAllUsersEmail;
const getAllDeposits = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _d;
    logger_1.logger.log(logger_1.level.debug, `>> getAllUsers()`);
    const { id, role } = req.currentUser;
    if (role != "SUPERADMIN") {
        return (0, utility_1.badRequestError)(res, "UNAUTHORIZED");
    }
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        var result;
        if (((_d = req === null || req === void 0 ? void 0 : req.query) === null || _d === void 0 ? void 0 : _d.W) == "1") {
            result = yield accountRepo.getAllWiths(req.query, options);
        }
        else {
            result = yield accountRepo.getAllDeposits(req.query, options);
        }
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getAllUsers() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getAllDeposits = getAllDeposits;
const getUserDetails5 = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getUserDetails()`);
    const { id } = req.currentUser;
    try {
        const result = yield (0, collection_repo_1.getMyCollection1)(req.query, {}, id);
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getUserDetails() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getUserDetails5 = getUserDetails5;
const editProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id } = req.currentUser;
    try {
        console.log(req.body);
        let result = yield (0, exports.uploadProfile)(req);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        result = yield (0, exports.uploadCoverImage)(req);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        result = yield accountRepo.editProfile(id, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.editProfile = editProfile;
const uploadVoucher = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id } = req.currentUser;
    try {
        console.log(req.body);
        let result = yield (0, exports.uploadVoucherPic)(req);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.uploadVoucher = uploadVoucher;
const editProfileNoPics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _e, _f, _g;
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id, role } = req.currentUser;
    if (role != "SUPERADMIN" && ((_e = req === null || req === void 0 ? void 0 : req.query) === null || _e === void 0 ? void 0 : _e.id)) {
        return (0, utility_1.badRequestError)(res, "UNAUTHORIZED");
    }
    try {
        let result = yield accountRepo.editProfile(((_f = req === null || req === void 0 ? void 0 : req.query) === null || _f === void 0 ? void 0 : _f.id) ? (_g = req === null || req === void 0 ? void 0 : req.query) === null || _g === void 0 ? void 0 : _g.id : id, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.editProfileNoPics = editProfileNoPics;
const rechargeUpdate = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id, role } = req.currentUser;
    try {
        let result = yield accountRepo.editRecharge(id, role, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.rechargeUpdate = rechargeUpdate;
const connectWallet = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id } = req.currentUser;
    try {
        const result = yield accountRepo.connectWallet(id, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.connectWallet = connectWallet;
const convert = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const { id } = req.currentUser;
    try {
        const result = yield accountRepo.convert(id, req.body);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< editProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.convert = convert;
const uploadVoucherPic = (req) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const { id } = req.currentUser;
    try {
        const files = req.files;
        const file = files.image[0];
        if (file.size / (1024 * 1024) > 5) {
            const data = {
                error: true,
                message: "File size exceed maximum limit",
            };
            return data;
        }
        if (file &&
            file.mimetype !== "image/webp" &&
            file.mimetype !== "image/jpeg" &&
            file.mimetype !== "image/png") {
            const data = {
                error: true,
                message: "Only webp, jpeg ,png",
            };
            return data;
            //return badRequestError(res, "Only webp, jpeg ,png");
        }
        let result;
        if (req.body.W == "1") {
            result = yield accountRepo.uploadWW(id, file, req.body);
        }
        else {
            result = yield accountRepo.uploadV(id, file, req.body);
        }
        if (result.error) {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
            const data = {
                error: true,
                message: result.message,
            };
            return data;
        }
        return result;
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< uploadProfile() error=${error}`);
        const data = {
            error: false,
            message: "",
        };
        return data;
    }
});
exports.uploadVoucherPic = uploadVoucherPic;
const uploadAppeal = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const { id } = req.currentUser;
    try {
        const files = req.files;
        const file = files.image[0];
        /*if (result.error) {
          return badRequestError(res, result.message);
        }
        return successfulRequest(res, Object(result));*/
        if (file.size / (1024 * 1024) > 5) {
            const data = {
                error: true,
                message: "File size exceed maximum limit",
            };
            return (0, utility_1.badRequestError)(res, data.message);
        }
        if (file &&
            file.mimetype !== "image/webp" &&
            file.mimetype !== "image/jpeg" &&
            file.mimetype !== "image/png") {
            const data = {
                error: true,
                message: "Only webp, jpeg ,png",
            };
            return (0, utility_1.badRequestError)(res, "Only webp, jpeg ,png");
        }
        const result = yield accountRepo.uploadApp(file, req.body);
        if (result.error) {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
            const data = {
                error: true,
                message: result.message,
            };
            return (0, utility_1.badRequestError)(res, data.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< uploadProfile() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.uploadAppeal = uploadAppeal;
const uploadProfile = (req) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const { id } = req.currentUser;
    try {
        const files = req.files;
        const file = files.avatar[0];
        if (file.size / (1024 * 1024) > 5) {
            const data = {
                error: true,
                message: "File size exceed maximum limit",
            };
            return data;
        }
        if (file &&
            file.mimetype !== "image/webp" &&
            file.mimetype !== "image/jpeg" &&
            file.mimetype !== "image/png") {
            const data = {
                error: true,
                message: "Only webp, jpeg ,png",
            };
            return data;
            //return badRequestError(res, "Only webp, jpeg ,png");
        }
        const result = yield accountRepo.uploadProfile(id, file, req.body);
        if (result.error) {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
            const data = {
                error: true,
                message: result.message,
            };
            return data;
        }
        return result;
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< uploadProfile() error=${error}`);
        const data = {
            error: false,
            message: "",
        };
        return data;
    }
});
exports.uploadProfile = uploadProfile;
const uploadCoverImage = (req) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadCoverImage()`);
    const { id } = req.currentUser;
    try {
        const files = req.files;
        const file = files.coverImage[0];
        const result = yield accountRepo.uploadCoverImage(id, file);
        if (result.error) {
            fs_1.default.unlink(file.path, () => {
                console.log("successfully Deleted");
            });
            return result;
        }
        return result;
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< uploadCoverImage() error=${error}`);
        const data = {
            error: false,
            message: "",
        };
        return data;
    }
});
exports.uploadCoverImage = uploadCoverImage;
const getTrendingUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getTrendingUsers()`);
    const extraParams = (0, utility_1.standardStructureStringToJson)(req.query);
    const options = (0, utility_1.getOptionsPipelineJson)(extraParams);
    try {
        const result = yield accountRepo.getTrendingUsers(req.query, options);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getTrendingUsers() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getTrendingUsers = getTrendingUsers;
const getStatistics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getStatistics()`);
    try {
        const result = yield accountRepo.getStatistics();
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getStatistics() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getStatistics = getStatistics;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWNjb3VudC5jb250cm9sbGVyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsiY29udHJvbGxlci9hY2NvdW50L2FjY291bnQuY29udHJvbGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUNBLGdEQUFvRDtBQUNwRCxtRkFBcUU7QUFDckUsaUZBQStFO0FBSy9FLGlEQU02QjtBQUc3Qiw0Q0FBb0I7QUFHYixNQUFNLEVBQUUsR0FBRyxDQUFPLEdBQVksRUFBRSxHQUFhLEVBQUUsRUFBRTs7SUFDdEQsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsS0FBSyxFQUFFLGdCQUFnQixDQUFDLENBQUM7SUFDMUMsSUFBSTtRQUNGLElBQUksTUFBTSxDQUFDO1FBQ1gsSUFBSSxNQUFBLEdBQUcsYUFBSCxHQUFHLHVCQUFILEdBQUcsQ0FBRSxJQUFJLDBDQUFFLEVBQUUsRUFBRTtZQUNqQixNQUFNLEdBQUcsTUFBTSxXQUFXLENBQUMsR0FBRyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztTQUMxQzthQUFNO1lBQ0wsTUFBTSxHQUFHLE1BQU0sV0FBVyxDQUFDLEVBQUUsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7U0FDekM7UUFDRCxJQUFJLE1BQU0sQ0FBQyxLQUFLLEVBQUU7WUFDaEIsT0FBTyxJQUFBLHlCQUFlLEVBQUMsR0FBRyxFQUFFLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQztTQUM3QztRQUNELGdEQUFnRDtRQUNoRCxPQUFPLElBQUEsMkJBQWlCLEVBQUMsR0FBRyxFQUFFLE1BQU0sQ0FBQyxDQUFDO0tBQ3ZDO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDZCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsd0JBQXdCLEtBQUssRUFBRSxDQUFDLENBQUM7UUFDekQsSUFBQSxxQkFBVyxFQUFDLEdBQUcsRUFBRSxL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