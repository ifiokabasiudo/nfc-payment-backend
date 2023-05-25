import { Router } from "express";
import * as accountController from "../../controller/account/account.controller";
const routes = Router({ mergeParams: true });
import { UserAuthenticationMiddleware } from "../../middleware/authentication";
import { upload } from "../../service/multer/profile";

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
routes.use(UserAuthenticationMiddleware);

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
  .put(
    upload.fields([
      {
        name: "image",
        maxCount: 1,
      },
    ]),
    accountController.uploadVoucher
  );
routes.route(PATH.APPEAL).put(
  upload.fields([
    {
      name: "image",
      maxCount: 1,
    },
  ]),
  accountController.uploadAppeal
);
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

export default routes;
