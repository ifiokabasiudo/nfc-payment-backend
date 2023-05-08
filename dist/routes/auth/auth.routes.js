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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController = __importStar(require("../../controller/auth/auth.controller"));
const routes = (0, express_1.Router)({ mergeParams: true });
const authentication_1 = require("../../middleware/authentication");
const user_validator_1 = require("../../validator/user.validator");
const user_constant_1 = require("../../constant/validator/user.constant");
const PATH = {
    ROOT: "/",
    CHECKUSERNAME: "/checkusername",
    REGISTER: "/register",
    VERIFY: "/verifyaccount",
    LOGIN: "/login",
    GOOGLELOGIN: "/googlelogin",
    RESETPASSWORD: "/reset-account-password",
    RESETCHANGEPASSWORD: "/resetpassword-changepassword",
    CHANGEPASSWORD: "/change-account-password",
    CHANGEEMAIL: "/changeemail",
    VERIFYEMAILCHANGE: "/verifyemailchange",
};
/**
 * @api {POST} /api/auth/register
 * @desc User Registration API
 * @access Public
 * **/
routes
    .route(PATH.REGISTER)
    .post((0, user_validator_1.validate)(user_constant_1.constants.REGISTER_USER), authController.registerUser);
/**
* @api {POST} /api/auth/verifyaccount
* @desc User Verification API
* @access Public
* **/
routes
    .route(PATH.VERIFY)
    .post((0, user_validator_1.validate)(user_constant_1.constants.VERIFY_USER), authController.verifyUser);
/**
 * @api {POST} /api/auth/login
 * @desc User Login API
 * @access Public
 * **/
routes
    .route(PATH.LOGIN)
    .post((0, user_validator_1.validate)(user_constant_1.constants.LOGIN), authController.loginUser);
/**
* @api {POST} /api/auth/checkusername
* @desc Username Check API
* @access Public
* **/
routes
    .route(PATH.CHECKUSERNAME)
    .get((0, user_validator_1.validate)(user_constant_1.constants.CHECKUSERNAME), authController.checkUsername);
/**
 * @api {PUT} /api/auth/reset-account-password
 * @desc User Reset Password API
 * @access Public
 * **/
routes.route(PATH.RESETPASSWORD).put((0, user_validator_1.validate)(user_constant_1.constants.RESETEMAIL), authController.resetPassword);
/**
* @api {PUT} /api/auth/resetpassword-changepassword
* @desc User Reset Password API
* @access Public
* **/
routes.route(PATH.RESETCHANGEPASSWORD).put((0, user_validator_1.validate)(user_constant_1.constants.RESETCHANGEPASSWORD), authController.resetPasswordChange);
/**
* @api {POST} /api/auth/googlelogin
* @desc User Login API
* @access Public
* **/
routes.route(PATH.GOOGLELOGIN).post(authController.googleLogin);
/**
 * * User Authorization middleware
 */
routes.use(authentication_1.UserAuthenticationMiddleware);
/**
 * @api {PUT} /api/auth/changeemail
 * @desc Change Email Send
 * @access Private
 * **/
routes
    .route(PATH.CHANGEEMAIL)
    .put((0, user_validator_1.validate)(user_constant_1.constants.SEND_CHANGE_EMAIL), authController.sendChangeEmail);
/**
 * @api {PUT} /api/auth/verifyemailchange
 * @desc Update Email
 * @access Private
 * **/
routes
    .route(PATH.VERIFYEMAILCHANGE)
    .put((0, user_validator_1.validate)(user_constant_1.constants.VERIFY_CHANGE_EMAIL), authController.verifyChangeEmail);
/**
* @api {PUT} /api/auth/change-account-password
* @desc Update Email
* @access Private
* **/
routes
    .route(PATH.CHANGEPASSWORD)
    .put((0, user_validator_1.validate)(user_constant_1.constants.VERIFY_CHANGE_PASSWORD), authController.changePassword);
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXV0aC5yb3V0ZXMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyb3V0ZXMvYXV0aC9hdXRoLnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLHNGQUF3RTtBQUN4RSxNQUFNLE1BQU0sR0FBRyxJQUFBLGdCQUFNLEVBQUMsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUM3QyxvRUFBK0U7QUFDL0UsbUVBQTBEO0FBQzFELDBFQUFnRjtBQUVoRixNQUFNLElBQUksR0FBRztJQUNYLElBQUksRUFBRSxHQUFHO0lBQ1QsYUFBYSxFQUFFLGdCQUFnQjtJQUMvQixRQUFRLEVBQUUsV0FBVztJQUNyQixNQUFNLEVBQUUsZ0JBQWdCO0lBQ3hCLEtBQUssRUFBRSxRQUFRO0lBQ2YsV0FBVyxFQUFFLGNBQWM7SUFDM0IsYUFBYSxFQUFFLHlCQUF5QjtJQUN4QyxtQkFBbUIsRUFBRSwrQkFBK0I7SUFDcEQsY0FBYyxFQUFFLDBCQUEwQjtJQUMxQyxXQUFXLEVBQUUsY0FBYztJQUMzQixpQkFBaUIsRUFBRSxvQkFBb0I7Q0FDeEMsQ0FBQztBQUVGOzs7O01BSU07QUFDTixNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUM7S0FDcEIsSUFBSSxDQUFDLElBQUEseUJBQVEsRUFBQyx5QkFBUyxDQUFDLGFBQWEsQ0FBQyxFQUFFLGNBQWMsQ0FBQyxZQUFZLENBQUMsQ0FBQztBQUV4RTs7OztLQUlLO0FBQ0wsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDO0tBQ2xCLElBQUksQ0FBQyxJQUFBLHlCQUFRLEVBQUMseUJBQVMsQ0FBQyxXQUFXLENBQUMsRUFBRSxjQUFjLENBQUMsVUFBVSxDQUFDLENBQUM7QUFFcEU7Ozs7TUFJTTtBQUNOLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQztLQUNqQixJQUFJLENBQUMsSUFBQSx5QkFBUSxFQUFDLHlCQUFTLENBQUMsS0FBSyxDQUFDLEVBQUUsY0FBYyxDQUFDLFNBQVMsQ0FBQyxDQUFDO0FBRTdEOzs7O0tBSUs7QUFDTCxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUM7S0FDekIsR0FBRyxDQUFDLElBQUEseUJBQVEsRUFBQyx5QkFBUyxDQUFDLGFBQWEsQ0FBQyxFQUFFLGNBQWMsQ0FBQyxhQUFhLENBQUMsQ0FBQztBQUV4RTs7OztNQUlNO0FBQ04sTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUMsR0FBRyxDQUFDLElBQUEseUJBQVEsRUFBQyx5QkFBUyxDQUFDLFVBQVUsQ0FBQyxFQUFDLGNBQWMsQ0FBQyxhQUFhLENBQUMsQ0FBQztBQUVsRzs7OztLQUlLO0FBQ0wsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsbUJBQW1CLENBQUMsQ0FBQyxHQUFHLENBQUMsSUFBQSx5QkFBUSxFQUFDLHlCQUFTLENBQUMsbUJBQW1CLENBQUMsRUFBQyxjQUFjLENBQUMsbUJBQW1CLENBQUMsQ0FBQztBQUd2SDs7OztLQUlLO0FBQ0wsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDLENBQUMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxXQUFXLENBQUMsQ0FBQztBQUVoRTs7R0FFRztBQUNILE1BQU0sQ0FBQyxHQUFHLENBQUMsNkNBQTRCLENBQUMsQ0FBQztBQUd6Qzs7OztNQUlNO0FBQ04sTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsV0FBVyxDQUFDO0tBQ3ZCLEdBQUcsQ0FBQyxJQUFBLHlCQUFRLEVBQUMseUJBQVMsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLGNBQWMsQ0FBQyxlQUFlLENBQUMsQ0FBQztBQUU5RTs7OztNQUlNO0FBQ04sTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUM7S0FDN0IsR0FBRyxDQUNGLElBQUEseUJBQVEsRUFBQyx5QkFBUyxDQUFDLG1CQUFtQixDQUFDLEVBQ3ZDLGNBQWMsQ0FBQyxpQkFBaUIsQ0FDakMsQ0FBQztBQUVGOzs7O0tBSUk7QUFDTixNQUFNO0tBQ0wsS0FBSyxDQUFDLElBQUksQ0FBQyxjQUFjLENBQUM7S0FDMUIsR0FBRyxDQUNGLElBQUEseUJBQVEsRUFBQyx5QkFBUyxDQUFDLHNCQUFzQixDQUFDLEVBQzFDLGNBQWMsQ0FBQyxjQUFjLENBQzlCLENBQUM7QUFFRixrQkFBZSxNQUFNLENBQUMifQ==