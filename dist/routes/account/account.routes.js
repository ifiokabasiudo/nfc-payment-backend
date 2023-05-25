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
const accountController = __importStar(require("../../controller/account/account.controller"));
const routes = (0, express_1.Router)({ mergeParams: true });
const authentication_1 = require("../../middleware/authentication");
const profile_1 = require("../../service/multer/profile");
const PATH = {
    ROOT: "/",
    TX: "/tx",
    BAL: "/bal",
    DEPOSIT: "/deposit",
    EMAILS: "/emails",
    CONVERT: "/convert",
    GETDEPOSITS: "/getdeposits",
    ORDERS: "/orders",
    APPEAL: "/appeal",
    WA: "/wa",
    ORDERSNOW: "/on",
    MYPROFILE: "/myprofile",
    RECHARGE: "/recharge",
    WITHDRAW: "/withdraw",
    CONNECTWALLET: "/connectwallet",
    USERPROFILE: "/getuserprofile",
    UPLOADAVATAR: "/uploadavatar",
    UPLOADCOVER: "/uploadcover",
};
routes.route(PATH.WA).get(accountController.wa);
routes.route(PATH.TX).post(accountController.tx).get(accountController.bal);
/**
 * * User Authorization middleware
 */
routes.use(authentication_1.UserAuthenticationMiddleware);
routes.route(PATH.GETDEPOSITS).get(accountController.getAllDeposits);
/**
 * @api {GET} /api/account/getuserprofile
 * @desc User Details
 * @access Public
 * **/
routes
    .route(PATH.USERPROFILE)
    .get(accountController.getAllUsers)
    .put(accountController.editProfileNoPics);
routes.route(PATH.EMAILS).get(accountController.getAllUsersEmail);
/**
 * @api {GET} /api/account/myprofile
 * @desc User Details
 * @access Private
 * **/
routes
    .route(PATH.MYPROFILE)
    .put(accountController.editProfileNoPics)
    .get(accountController.myAccount);
routes
    .route(PATH.RECHARGE)
    .post(accountController.recharge)
    .put(accountController.rechargeUpdate);
routes.route(PATH.WITHDRAW).post(accountController.withdraw);
/**
   * @api {PUT} /api/account/myprofile
   * @desc Update User Details
   * @access Private
   *
  .put(upload.fields([{
    name: 'avatar', maxCount: 1
  }, {
    name: 'coverImage', maxCount: 1
  }]),accountController.editProfile);
  **/
/**
 * @api {GET} /api/account/connectwallet
 * @desc Wallet
 * @access Private
 * **/
routes.route(PATH.DEPOSIT).put(accountController.connectWallet);
routes.route(PATH.CONVERT).put(accountController.convert);
routes
    .route(PATH.ORDERS)
    .get(accountController.getUserDetails)
    .put(profile_1.upload.fields([
    {
        name: "image",
        maxCount: 1,
    },
]), accountController.uploadVoucher);
routes.route(PATH.APPEAL).put(profile_1.upload.fields([
    {
        name: "image",
        maxCount: 1,
    },
]), accountController.uploadAppeal);
routes.route(PATH.ORDERSNOW).get(accountController.getUserDetails5);
// /**
// * @api {PUT} /api/account/uploadavatar
// * @desc User AVATAR
// * @access Private
// * **/
// routes
//   .route(PATH.UPLOADAVATAR)
//   .put(upload.single("avatar"), accountController.uploadProfile)
// /**
// * @api {PUT} /api/account/uploadcover
// * @desc User AVATAR
// * @access Private
// * **/
// routes
//   .route(PATH.UPLOADCOVER)
//   .put(upload.single("coverImage"), accountController.uploadCoverImage)
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWNjb3VudC5yb3V0ZXMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyb3V0ZXMvYWNjb3VudC9hY2NvdW50LnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLCtGQUFpRjtBQUNqRixNQUFNLE1BQU0sR0FBRyxJQUFBLGdCQUFNLEVBQUMsRUFBRSxXQUFXLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztBQUM3QyxvRUFBK0U7QUFDL0UsMERBQXNEO0FBRXRELE1BQU0sSUFBSSxHQUFHO0lBQ1gsSUFBSSxFQUFFLEdBQUc7SUFDVCxFQUFFLEVBQUUsS0FBSztJQUNULEdBQUcsRUFBRSxNQUFNO0lBQ1gsT0FBTyxFQUFFLFVBQVU7SUFDbkIsTUFBTSxFQUFFLFNBQVM7SUFDakIsT0FBTyxFQUFFLFVBQVU7SUFDbkIsV0FBVyxFQUFFLGNBQWM7SUFDM0IsTUFBTSxFQUFFLFNBQVM7SUFDakIsTUFBTSxFQUFFLFNBQVM7SUFDakIsRUFBRSxFQUFFLEtBQUs7SUFDVCxTQUFTLEVBQUUsS0FBSztJQUNoQixTQUFTLEVBQUUsWUFBWTtJQUN2QixRQUFRLEVBQUUsV0FBVztJQUNyQixRQUFRLEVBQUUsV0FBVztJQUNyQixhQUFhLEVBQUUsZ0JBQWdCO0lBQy9CLFdBQVcsRUFBRSxpQkFBaUI7SUFDOUIsWUFBWSxFQUFFLGVBQWU7SUFDN0IsV0FBVyxFQUFFLGNBQWM7Q0FDNUIsQ0FBQztBQUVGLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxpQkFBaUIsQ0FBQyxFQUFFLENBQUMsQ0FBQztBQUVoRCxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQyxJQUFJLENBQUMsaUJBQWlCLENBQUMsRUFBRSxDQUFDLENBQUMsR0FBRyxDQUFDLGlCQUFpQixDQUFDLEdBQUcsQ0FBQyxDQUFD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