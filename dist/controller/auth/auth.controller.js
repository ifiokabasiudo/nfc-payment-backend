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
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyChangeEmail = exports.sendChangeEmail = exports.changePassword = exports.resetPasswordChange = exports.checkUsername = exports.resetPassword = exports.googleLogin = exports.loginUser = exports.verifyUser = exports.registerUser = void 0;
const logger_1 = require("../../config/logger");
const authRepo = __importStar(require("../../repository/auth/auth.repo"));
const express_validator_1 = require("express-validator");
const utility_1 = require("../../utils/utility");
const registerUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> registerUser()`);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const { email, password, securityPassword, role, username } = req.body;
        const registerInput = {
            email: email.toLowerCase(),
            username,
            role,
            password,
            securityPassword,
        };
        const result = yield authRepo.registerUser(registerInput);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< registerUser() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.registerUser = registerUser;
const verifyUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> verifyUser()`);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const { email, verificationCode } = req.body;
        const verificationInput = {
            email: email.toLowerCase(),
            verificationCode,
        };
        const result = yield authRepo.verifyUser(verificationInput);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< verifyUser() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.verifyUser = verifyUser;
const loginUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> loginUser()`);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const { email, password } = req.body;
        const loginInput = {
            email: email.toLowerCase(),
            password,
        };
        const result = yield authRepo.loginUser(loginInput);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< loginUser() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.loginUser = loginUser;
const googleLogin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> googleLogin()`);
    try {
        const { idToken } = req.body;
        const result = yield authRepo.googleLogin(idToken);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< googleLogin() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.googleLogin = googleLogin;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> resetPassword()`);
    const { email } = req.body;
    const errors = (0, express_validator_1.validationResult)(req);
    const type = req.query.type;
    console.log(type);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.forgotPassword(email, type);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< resetPassword() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.resetPassword = resetPassword;
const checkUsername = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> checkUsername()`);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.checkUsername(req.query.username.toString());
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< checkUsername() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.checkUsername = checkUsername;
const resetPasswordChange = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> resetPasswordChange()`);
    const { newPassword, confirmPassword, resetPasswordToken } = req.body;
    const errors = (0, express_validator_1.validationResult)(req);
    const type = req.query.type;
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.resetPassword(newPassword, confirmPassword, resetPasswordToken, type);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< resetPasswordChange() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.resetPasswordChange = resetPasswordChange;
const changePassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> passwordChange()`);
    const { id } = req.currentUser;
    const { newPassword, confirmPassword, currentPassword } = req.body;
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.changePassword(id, currentPassword, newPassword, confirmPassword);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< passwordChange() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.changePassword = changePassword;
const sendChangeEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> sendChangeEmail()`);
    const { id } = req.currentUser;
    const { newEmail } = req.body;
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.sendChangeEmail(id, newEmail);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< sendChangeEmail() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.sendChangeEmail = sendChangeEmail;
const verifyChangeEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> verifyChangeEmail()`);
    const { id } = req.currentUser;
    const { newEmail, verificationCode } = req.body;
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield authRepo.verifyChangeEmail(id, newEmail, verificationCode);
        if (result.error) {
            return (0, utility_1.badRequestError)(res, result.message);
        }
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, result);
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< verifyChangeEmail() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.verifyChangeEmail = verifyChangeEmail;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXV0aC5jb250cm9sbGVyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsiY29udHJvbGxlci9hdXRoL2F1dGguY29udHJvbGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUNBLGdEQUFvRDtBQUNwRCwwRUFBNEQ7QUFJNUQseURBQXFEO0FBR3JELGlEQUk2QjtBQUt0QixNQUFNLFlBQVksR0FBRyxDQUFPLEdBQVksRUFBRSxHQUFhLEVBQUUsRUFBRTtJQUNoRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsbUJBQW1CLENBQUMsQ0FBQztJQUM3QyxNQUFNLE1BQU0sR0FBRyxJQUFBLG9DQUFnQixFQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ3JDLElBQUk7UUFDRixJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxFQUFFO1lBQ3JCLE9BQU8sSUFBQSx5QkFBZSxFQUFDLEdBQUcsRUFBRSxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUM7U0FDcEQ7UUFFRCxNQUFNLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRSxnQkFBZ0IsRUFBQyxJQUFJLEVBQUUsUUFBUSxFQUFFLEdBQUcsR0FBRyxDQUFDLElBQUksQ0FBQztRQUN0RSxNQUFNLGFBQWEsR0FBYztZQUMvQixLQUFLLEVBQUUsS0FBSyxDQUFDLFdBQVcsRUFBRTtZQUMxQixRQUFRO1lBQ1IsSUFBSTtZQUNKLFFBQVE7WUFDUixnQkFBZ0I7U0FDakIsQ0FBQztRQUVGLE1BQU0sTUFBTSxHQUFHLE1BQU0sUUFBUSxDQUFDLFlBQVksQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUMxRCxJQUFJLE1BQU0sQ0FBQyxLQUFLLEVBQUU7WUFDaEIsT0FBTyxJQUFBLHlCQUFlLEVBQUMsR0FBRyxFQUFFLE1BQU0sQ0FBQyxPQUFPLENBQUMsQ0FBQztTQUM3QztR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