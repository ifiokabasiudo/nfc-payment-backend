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
exports.verifyChangeEmail = exports.changeEmail = exports.sendChangeEmail = exports.resetPassword = exports.forgotPassword = exports.checkUsername = exports.forgetPasswordEmail = exports.withEmail = exports.depositEmail = exports.verificationEmail = exports.changePassword = exports.googleLogin = exports.loginUser = exports.verifyUser = exports.registerUser = void 0;
const nanoid_1 = require("nanoid");
const fs_1 = __importDefault(require("fs"));
const path = __importStar(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const unique_username_generator_1 = require("unique-username-generator");
const utility_1 = require("../../utils/utility");
const logger_1 = require("../../config/logger");
const user_1 = __importDefault(require("../../model/user"));
const nft_1 = __importDefault(require("../../model/nft"));
const collection_1 = __importDefault(require("../../model/collection"));
const jwt_auth_1 = __importDefault(require("../../service/jwt_auth/jwt_auth"));
const authService = __importStar(require("../../service/auth.service"));
const transport_1 = __importDefault(require("../../utils/transport"));
const user_2 = __importDefault(require("../../model/user"));
const application_1 = require("../../constant/application");
const nanoid = (0, nanoid_1.customAlphabet)(process.env.CUSTOM_NUMBER, 6);
const uidNanoid = (0, nanoid_1.customAlphabet)(process.env.CUSTOM_NUMBER, 10);
const registerUser = (registerInput) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> registerUser()`);
    const userData = yield user_1.default.find({
        email: registerInput.email,
    });
    const usernameAvailable = yield (0, exports.checkUsername)(registerInput.username);
    if (!usernameAvailable.body.available) {
        const data = {
            error: true,
            message: "Username is taken",
        };
        return data;
    }
    let data = { error: false, message: "" };
    const verificationCode = nanoid();
    const uid = uidNanoid();
    if (!userData || userData.length <= 0) {
        const encryptPassword = yield (0, utility_1.encrypt)(registerInput.password);
        yield authService.addUser(Object.assign(Object.assign({}, registerInput), { verificationCode,
            uid, password: encryptPassword }));
        try {
            yield (0, exports.verificationEmail)(registerInput.email, verificationCode);
        }
        catch (error) {
            console.log(error.message);
        }
        data = { error: false, message: "User Registered successfully" };
        return data;
    }
    else {
        const encryptPassword = yield (0, utility_1.encrypt)(registerInput.password);
        if (userData &&
            userData.length > 0 &&
            userData[0].status.toString() == "ACTIVE") {
            data = { error: true, message: "Email already exists" };
            return data;
        }
        yield user_1.default.findOneAndUpdate({ email: registerInput.email }, Object.assign(Object.assign({}, registerInput), { verificationCode, password: encryptPassword }));
        try {
            yield (0, exports.verificationEmail)(registerInput.email, verificationCode);
        }
        catch (error) {
            console.log(error.message);
        }
        data = { error: false, message: "User Registered successfully" };
        return data;
    }
});
exports.registerUser = registerUser;
const verifyUser = (verificationData) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> verifyUser()`);
    const userData = yield user_1.default.find({
        email: verificationData.email.toLowerCase(),
    });
    if (!userData || userData.length <= 0) {
        const data = { error: true, message: "User does not exist" };
        return data;
    }
    if (userData[0].status.toString() == "ACTIVE") {
        const data = { error: true, message: "User is already verified" };
        return data;
    }
    if (userData[0].verificationCode != verificationData.verificationCode) {
        console.log(userData[0].verificationCode);
        console.log(verificationData.verificationCode);
        const data = { error: true, message: "Verification code is not correct" };
        return data;
    }
    const tokenPayload = {
        id: userData[0]._id,
        email: userData[0].email,
        role: userData[0].role,
    };
    const auth = new jwt_auth_1.default();
    const accessToken = yield auth.createToken(tokenPayload);
    yield user_1.default.findOneAndUpdate({ email: verificationData.email }, { $set: { status: "ACTIVE", verificationCode: "" } });
    const data = {
        error: false,
        message: "Verification is Successful",
        data: {
            accessToken,
        },
    };
    return data;
});
exports.verifyUser = verifyUser;
const loginUser = (loginInput) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> loginUser()`);
    const userData = yield user_1.default.find({
        email: loginInput.email.toLowerCase(),
    });
    if (!userData || userData.length <= 0) {
        const data = { error: true, message: "User does not exist" };
        return data;
    }
    if (userData[0].googleId !== "null") {
        const data = {
            error: true,
            message: "Login via google",
        };
        return data;
    }
    if (userData[0].status.toString() === "INACTIVE") {
        try {
            yield (0, exports.verificationEmail)(loginInput.email, userData[0].verificationCode);
        }
        catch (error) {
            console.log(error.message);
        }
        const data = {
            error: true,
            message: "Cannot Login Email Not Verified, OTP send to your email",
        };
        return data;
    }
    const decryptPassword = yield (0, utility_1.decrypt)(loginInput.password, userData[0].password);
    if (!decryptPassword) {
        const data = { error: true, message: "Password not matched" };
        return data;
    }
    const tokenPayload = {
        id: userData[0]._id,
        email: userData[0].email,
        role: userData[0].role,
    };
    const auth = new jwt_auth_1.default();
    const accessToken = yield auth.createToken(tokenPayload);
    const [totalCreations, totalCollections] = yield Promise.all([
        nft_1.default.find({ userId: userData[0]._id }).count(),
        collection_1.default.find({ userId: userData[0]._id }).count(),
    ]);
    const data = {
        error: false,
        message: "Login Successful",
        data: {
            accessToken,
        },
    };
    return data;
});
exports.loginUser = loginUser;
const googleLogin = (idToken) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> googleLogin()`);
    try {
        const { userid, email, name } = yield authService.googleUserVerify(idToken);
        const userData = yield user_1.default.find({ email: email });
        if (userData &&
            userData.length > 0 &&
            userData[0].status.toString() === "ACTIVE" &&
            userData[0].googleId === "null") {
            const data = { error: true, message: "This user need password login" };
            return data;
        }
        if (!userData || userData.length <= 0) {
            const username = yield checkUniqueId(email);
            console.log(username);
            yield authService.addGoogleUser({
                username: username,
                fullName: username,
                googleId: userid,
                authProvider: "GOOGLE",
                email,
                status: "ACTIVE",
            });
            const userDetails = yield user_1.default.find({
                email: email,
                status: "ACTIVE",
            });
            const tokenPayload = {
                id: userDetails[0]._id,
                email: userDetails[0].email,
                role: userDetails[0].role,
            };
            const auth = new jwt_auth_1.default();
            const accessToken = yield auth.createToken(tokenPayload);
            const [totalCreations, totalCollections] = yield Promise.all([
                nft_1.default.find({ creatorId: userDetails[0]._id }).count(),
                collection_1.default.find({ ownerId: userDetails[0]._id }).count(),
            ]);
            const data = {
                error: false,
                message: "User Registered successfully",
                data: {
                    userId: userDetails[0]._id.toString(),
                    email: tokenPayload.email,
                    fullName: userData[0].firstName,
                    lastName: userData[0].lastName,
                    username: userDetails[0].username,
                    role: tokenPayload.role,
                    kycStatus: userDetails[0].kycStatus,
                    createdAt: userDetails[0].createdAt,
                    updatedAt: userDetails[0].updatedAt,
                    status: "ACTIVE",
                    authProvider: userDetails[0].authProvider,
                    accessToken,
                    connectedWallet: userDetails[0].connectedWallet,
                    totalCreations,
                    totalCollections,
                },
            };
            return data;
        }
        const tokenPayload = {
            id: userData[0]._id,
            email: userData[0].email,
            role: userData[0].role,
        };
        const auth = new jwt_auth_1.default();
        const accessToken = yield auth.createToken(tokenPayload);
        const [totalCreations, totalCollections] = yield Promise.all([
            nft_1.default.find({ creatorId: userData[0]._id }).count(),
            collection_1.default.find({ ownerId: userData[0]._id }).count(),
        ]);
        const data = {
            error: false,
            message: "Login Successful",
            data: {
                userId: userData[0]._id.toString(),
                email: tokenPayload.email,
                fullName: userData[0].firstName,
                lastName: userData[0].lastName,
                username: userData[0].username,
                role: tokenPayload.role,
                kycStatus: userData[0].kycStatus,
                createdAt: userData[0].createdAt,
                updatedAt: userData[0].updatedAt,
                status: "ACTIVE",
                authProvider: userData[0].authProvider,
                accessToken,
                connectedWallet: userData[0].connectedWallet,
                totalCreations,
                totalCollections,
            },
        };
        return data;
    }
    catch (err) {
        console.log(err);
        const data = {
            error: true,
            message: "Invalid Token",
        };
        return data;
    }
});
exports.googleLogin = googleLogin;
function checkUniqueId(email) {
    return __awaiter(this, void 0, void 0, function* () {
        let username = (0, unique_username_generator_1.generateFromEmail)(email, 0);
        while (yield checkInDb(username)) {
            username = (0, unique_username_generator_1.generateFromEmail)(email, Math.floor(Math.random() * 5));
        }
        return username;
    });
}
function checkInDb(username) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let idFound = yield user_1.default.findOne({ username });
            if (idFound)
                return true;
            else
                return false;
        }
        catch (err) {
            console.log(err);
            return false;
        }
    });
}
const changePassword = (_id, currentPassword, newPassword, confirmPassword) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> loginUser()`);
    const userData = yield user_1.default.find({
        _id: _id,
    });
    if (userData[0].status.toString() === "INACTIVE") {
        const data = { error: true, message: "User does not exist" };
        return data;
    }
    const decryptPassword = yield (0, utility_1.decrypt)(currentPassword, userData[0].password);
    if (!decryptPassword) {
        const data = { error: true, message: "Password not matched" };
        return data;
    }
    if (newPassword !== confirmPassword) {
        return {
            error: true,
            message: "Confirm password does not match with password",
        };
    }
    const encryptPassword = yield (0, utility_1.encrypt)(newPassword);
    yield user_1.default.findOneAndUpdate({
        _id: userData[0]._id,
    }, {
        $set: {
            password: encryptPassword,
        },
    });
    return {
        error: false,
        message: "Password updated successfully",
    };
});
exports.changePassword = changePassword;
const verificationEmail = (email, verificationCode) => __awaiter(void 0, void 0, void 0, function* () {
    let html = fs_1.default.readFileSync(path.resolve("./src/template/Account_Activation/index.html"), "utf8");
    let verificationTemplate = html.replace(/APP_USERNAME/g, email);
    verificationTemplate = verificationTemplate.replace(/VERIFICATION_CODE/g, verificationCode);
    verificationTemplate = verificationTemplate.replace(/ACTIVATION_LINK/g, application_1.constants.FRONTENDURL + "/verify?verify=" + email + "&verificationCode=" + verificationCode);
    yield transport_1.default.sendMail({
        from: "Verify@nodexigub.com",
        to: email,
        subject: "Verification Code",
        text: verificationCode,
        html: verificationTemplate,
    });
    logger_1.logger.log(logger_1.level.info, `>> email sent successfully()`);
});
exports.verificationEmail = verificationEmail;
const depositEmail = (uid, username, amount) => __awaiter(void 0, void 0, void 0, function* () {
    let html = fs_1.default.readFileSync(path.resolve("./src/template/Deposit/index.html"), "utf8");
    let verificationTemplate = html.replace(/APP_USERNAME/g, amount);
    verificationTemplate = verificationTemplate.replace(/VERIFICATION_CODE/g, uid);
    verificationTemplate = verificationTemplate.replace(/USERNAME/g, username);
    verificationTemplate = verificationTemplate.replace(/AMOUNT/g, amount);
    verificationTemplate = verificationTemplate.replace(/ACTIVATION_LINK/g, 'https://admin-NFC-payment.t-d-h.tech' + "/user?uid=" + uid);
    yield transport_1.default.sendMail({
        from: "Verify@nodexigub.com",
        to: 'meerawais6262@gmail.com',
        //to: 'collinskrubu723@gmail.com',
        subject: "User Deposited",
        text: uid,
        html: verificationTemplate,
    });
    logger_1.logger.log(logger_1.level.info, `>> email sent successfully()`);
});
exports.depositEmail = depositEmail;
const withEmail = (uid, username, amount) => __awaiter(void 0, void 0, void 0, function* () {
    let html = fs_1.default.readFileSync(path.resolve("./src/template/Withdraw/index.html"), "utf8");
    let verificationTemplate = html.replace(/APP_USERNAME/g, amount);
    verificationTemplate = verificationTemplate.replace(/VERIFICATION_CODE/g, uid);
    verificationTemplate = verificationTemplate.replace(/USERNAME/g, username);
    verificationTemplate = verificationTemplate.replace(/AMOUNT/g, amount);
    verificationTemplate = verificationTemplate.replace(/ACTIVATION_LINK/g, 'https://admin-NFC-payment.t-d-h.tech' + "/user?uid=" + uid);
    yield transport_1.default.sendMail({
        from: "Verify@nodexigub.com",
        to: 'meerawais6262@gmail.com',
        //to: 'collinskrubu723@gmail.com',
        subject: "User Deposited",
        text: uid,
        html: verificationTemplate,
    });
    logger_1.logger.log(logger_1.level.info, `>> email sent successfully()`);
});
exports.withEmail = withEmail;
const forgetPasswordEmail = (email, resetPasswordToken, type) => __awaiter(void 0, void 0, void 0, function* () {
    let html = fs_1.default.readFileSync(path.resolve("./src/template/Password_Reset/index.html"), "utf8");
    const resetPasswordEndPoint = `${application_1.constants.FRONTENDURL}/reset?token=${resetPasswordToken}&type=${type}`;
    let verificationTemplate = html.replace(/APP_USERNAME/g, email);
    verificationTemplate = verificationTemplate.replace(/RESET_PASSWORD_LINK/g, resetPasswordEndPoint);
    yield transport_1.default.sendMail({
        from: "Reset@nodexigub.com",
        to: email,
        subject: "Forget Password",
        text: resetPasswordEndPoint,
        html: verificationTemplate,
    });
    logger_1.logger.log(logger_1.level.info, `>> email sent successfully()`);
});
exports.forgetPasswordEmail = forgetPasswordEmail;
const checkUsername = (username) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> checkUsername()`);
    //checking username exists
    const existUsername = yield user_2.default.findOne({
        username: username.toLocaleLowerCase(),
    });
    if (existUsername) {
        const data = {
            error: false,
            body: { available: false },
            message: "Username is not Available",
        };
        return data;
    }
    else {
        const data = {
            error: false,
            body: { available: true },
            message: "Username is Available",
        };
        return data;
    }
});
exports.checkUsername = checkUsername;
const forgotPassword = (email, type) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> forgotPassword()`);
    const userExist = yield user_1.default.find({
        email,
    });
    let data = { error: false, message: "" };
    if (!userExist || userExist.length <= 0) {
        data = { error: true, message: "User does not exist" };
        return data;
    }
    if (userExist[0].status == 'INACTIVE') {
        const data = { error: true, message: "User does not exist" };
        return data;
    }
    const resetPasswordToken = crypto_1.default.randomBytes(32).toString("hex");
    yield user_1.default.findOneAndUpdate({ email }, { $set: { resetPasswordToken, tokenCreatedAt: new Date() } });
    yield (0, exports.forgetPasswordEmail)(email, resetPasswordToken, type);
    data = {
        error: false,
        message: "We have sent email please check your inbox to reset your password",
    };
    return data;
});
exports.forgotPassword = forgotPassword;
const resetPassword = (newPassword, confirmPassword, resetPasswordToken, type) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> resetPassword()`);
    let data = { error: false, message: "" };
    const userExist = yield user_1.default.find({ resetPasswordToken });
    if (userExist && userExist.length > 0) {
        const tokenCreatedAt = new Date(userExist[0].tokenCreatedAt);
        const add24Hours = new Date(tokenCreatedAt.getTime() + 24 * 60 * 60 * 1000);
        if (add24Hours < new Date()) {
            data = {
                error: true,
                message: "Your Reset password token is expired, Please try again",
            };
            return data;
        }
        if (newPassword !== confirmPassword) {
            data = {
                error: true,
                message: "Confirm password does not match with password",
            };
            return data;
        }
        const encryptPassword = yield (0, utility_1.encrypt)(newPassword);
        if (type == 'S') {
            yield user_1.default.findOneAndUpdate({
                resetPasswordToken,
                _id: userExist[0]._id,
            }, {
                $set: {
                    securityPassword: newPassword,
                    resetPasswordToken: "",
                    tokenCreatedAt: "",
                },
            });
        }
        else {
            yield user_1.default.findOneAndUpdate({
                resetPasswordToken,
                _id: userExist[0]._id,
            }, {
                $set: {
                    password: encryptPassword,
                    resetPasswordToken: "",
                    tokenCreatedAt: "",
                },
            });
        }
        data = {
            error: false,
            message: "Password updated successfully",
        };
        return data;
    }
    data = {
        error: true,
        message: "Reset Password link expired. Please generate new Token.",
    };
    return data;
});
exports.resetPassword = resetPassword;
const sendChangeEmail = (_id, email) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> sendChangeEmail()`);
    const [userData, myEmail, emailExist] = yield Promise.all([
        user_1.default.find({ _id }),
        user_1.default.find({ _id, email }),
        user_1.default.find({ _id: { $ne: _id }, email }),
    ]);
    let data = { error: false, message: "" };
    if (myEmail && myEmail.length > 0) {
        data = { error: true, message: "Enter different email" };
        return data;
    }
    if (emailExist && emailExist.length > 0) {
        data = { error: true, message: "This email is already registered" };
        return data;
    }
    const verificationCode = nanoid();
    yield user_1.default.findOneAndUpdate({ _id, email: userData[0].email }, {
        $set: {
            verificationCode,
            newEmail: email,
            verificationCreatedAt: new Date(),
        },
    });
    (0, exports.changeEmail)(userData[0].email, email, verificationCode);
    data = {
        error: false,
        message: "We have sent email please check your inbox to change your email",
    };
    return data;
});
exports.sendChangeEmail = sendChangeEmail;
const changeEmail = (oldEmail, email, verificationCode) => __awaiter(void 0, void 0, void 0, function* () {
    let html = fs_1.default.readFileSync(path.resolve("./src/template/emailChange.html"), "utf8");
    let changeEmailTemplate = html.replace(/OLD_EMAIL_ADDRESS/g, oldEmail);
    changeEmailTemplate = changeEmailTemplate.replace(/NEW_EMAIL_ADDRESS/g, email);
    changeEmailTemplate = changeEmailTemplate.replace(/APP_USERNAME/g, email);
    changeEmailTemplate = changeEmailTemplate.replace(/VERIFICATION_CODE/g, verificationCode);
    changeEmailTemplate = changeEmailTemplate.replace(/RESET_PASSWORD_LINK/g, application_1.constants.FRONTENDURL + "/changeemail/" + email + "/" + verificationCode);
    yield transport_1.default
        .sendMail({
        from: "Minto@nodexigub.com",
        to: email,
        subject: "Change Email",
        text: verificationCode,
        html: changeEmailTemplate,
    })
        .catch((error) => {
        logger_1.logger.log(logger_1.level.info, `>> email sent failed()${error}`);
    });
    logger_1.logger.log(logger_1.level.info, `>> email sent successfully()`);
});
exports.changeEmail = changeEmail;
const verifyChangeEmail = (_id, newEmail, verificationCode) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> verifyChangeEmail()`);
    const [userData, myEmail, emailExist] = yield Promise.all([
        user_1.default.find({ _id, newEmail, verificationCode }),
        user_1.default.find({ _id, email: newEmail }),
        user_1.default.find({ _id: { $ne: _id }, email: newEmail }),
    ]);
    let data = { error: false, message: "" };
    if (myEmail && myEmail.length > 0) {
        data = { error: true, message: "Enter different email" };
        return data;
    }
    if (emailExist && emailExist.length > 0) {
        data = { error: true, message: "This email is already registered" };
        return data;
    }
    if (userData && userData.length > 0) {
        const verificationCodeCreated = new Date(userData[0].verificationCreatedAt);
        const add3Minutes = new Date(verificationCodeCreated.getTime() + 3 * 60 * 1000);
        if (add3Minutes < new Date()) {
            data = {
                error: true,
                message: "Your verification code is expired, Please try again",
            };
            return data;
        }
        yield user_1.default.findOneAndUpdate({ _id, newEmail, verificationCode }, {
            $set: {
                email: newEmail,
                newEmail: "",
                verificationCode: "",
                verificationCreatedAt: "",
            },
        });
        data = {
            error: false,
            message: "Email updated successfully",
        };
        return data;
    }
    data = {
        error: true,
        message: "Invalid verification code",
    };
    return data;
});
exports.verifyChangeEmail = verifyChangeEmail;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXV0aC5yZXBvLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicmVwb3NpdG9yeS9hdXRoL2F1dGgucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLG1DQUF3QztBQUN4Qyw0Q0FBb0I7QUFDcEIsMkNBQTZCO0FBQzdCLG9EQUE0QjtBQUM1Qix5RUFBOEQ7QUFDOUQsaURBQXVEO0FBQ3ZELGdEQUFvRDtBQUNwRCw0REFJMEI7QUFHMUIsMERBQXVDO0FBQ3ZDLHdFQUFxRDtBQUVyRCwrRUFBc0Q7QUFFdEQsd0VBQTBEO0FBQzFELHNFQUFnRDtBQUNoRCw0REFBb0M7QUFFcEMsNERBQW9FO0FBRXBFLE1BQU0sTUFBTSxHQUFHLElBQUEsdUJBQWMsRUFBQyxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsRUFBRSxDQUFDLENBQUMsQ0FBQztBQUM1RCxNQUFNLFNBQVMsR0FBRyxJQUFBLHVCQUFjLEVBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLEVBQUUsRUFBRSxDQUFDLENBQUM7QUFZekQsTUFBTSxZQUFZLEdBQUcsQ0FBTyxhQUF3QixFQUFFLEVBQUU7SUFDN0QsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLG1CQUFtQixDQUFDLENBQUM7SUFDNUMsTUFBTSxRQUFRLEdBQUcsTUFBTSxjQUFTLENBQUMsSUFBSSxDQUFDO1FBQ3BDLEtBQUssRUFBRSxhQUFhLENBQUMsS0FBSztLQUMzQixDQUFDLENBQUM7SUFDSCxNQUFNLGlCQUFpQixHQUFHLE1BQU0sSUFBQSxxQkFBYSxFQUFDLGFBQWEsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUN0RSxJQUFJLENBQUMsaUJBQWlCLENBQUMsSUFBSSxDQUFDLFNBQVMsRUFBRTtRQUNyQyxNQUFNLElBQUksR0FBRztZQUNYLEtBQUssRUFBRSxJQUFJO1lBQ1gsT0FBTyxFQUFFLG1CQUFtQjtTQUM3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