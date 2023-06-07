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
                accessToken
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXV0aC5yZXBvLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicmVwb3NpdG9yeS9hdXRoL2F1dGgucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLG1DQUF3QztBQUN4Qyw0Q0FBb0I7QUFDcEIsMkNBQTZCO0FBQzdCLG9EQUE0QjtBQUM1Qix5RUFBOEQ7QUFDOUQsaURBQXVEO0FBQ3ZELGdEQUFvRDtBQUNwRCw0REFJMEI7QUFHMUIsK0VBQXNEO0FBRXRELHdFQUEwRDtBQUMxRCxzRUFBZ0Q7QUFDaEQsNERBQW9DO0FBRXBDLDREQUFvRTtBQUVwRSxNQUFNLE1BQU0sR0FBRyxJQUFBLHVCQUFjLEVBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxhQUFhLEVBQUUsQ0FBQyxDQUFDLENBQUM7QUFDNUQsTUFBTSxTQUFTLEdBQUcsSUFBQSx1QkFBYyxFQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxFQUFFLEVBQUUsQ0FBQyxDQUFDO0FBWXpELE1BQU0sWUFBWSxHQUFHLENBQU8sYUFBd0IsRUFBRSxFQUFFO0lBQzdELGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxtQkFBbUIsQ0FBQyxDQUFDO0lBQzVDLE1BQU0sUUFBUSxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQztRQUNwQyxLQUFLLEVBQUUsYUFBYSxDQUFDLEtBQUs7S0FDM0IsQ0FBQyxDQUFDO0lBQ0gsTUFBTSxpQkFBaUIsR0FBRyxNQUFNLElBQUEscUJBQWEsRUFBQyxhQUFhLENBQUMsUUFBUSxDQUFDLENBQUM7SUFDdEUsSUFBSSxDQUFDLGlCQUFpQixDQUFDLElBQUksQ0FBQyxTQUFTLEVBQUU7UUFDckMsTUFBTSxJQUFJLEdBQUc7WUFDWCxLQUFLLEVBQUUsSUFBSTtZQUNYLE9BQU8sRUFBRSxtQkFBbUI7U0FDN0IsQ0FBQztRQUNGLE9BQU8sSUFBSSxDQUFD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