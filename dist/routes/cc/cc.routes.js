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
const routes = (0, express_1.Router)({ mergeParams: true });
const profile_1 = require("../../service/multer/profile");
const authentication_1 = require("../../middleware/authentication");
const collectionController = __importStar(require("../../controller/cc/cc.controller"));
const collection_validator_1 = require("../../validator/collection.validator");
const collection_constant_1 = require("../../constant/validator/collection.constant");
const PATH = {
    ROOT: "/",
    LIKE: "/like",
    BROWSE: "/browse",
    BROWSEID: "/browsebyid",
    NFT: "/nft",
};
routes
    .route(PATH.BROWSEID + "/:collectionid")
    .get(collectionController.getUserCollection);
routes.route(PATH.BROWSEID + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes
    .route(PATH.BROWSE)
    .get((0, collection_validator_1.validate)(collection_constant_1.constants.SORTPARAMS), collectionController.getAllUsersCollection);
/**
 * * User Authorization middleware
 */
routes.use(authentication_1.UserAuthenticationMiddleware);
/**
 * @api {POST} /api/collection
 * @desc Create Collection
 * @access Private
 * **/
routes
    .route(PATH.ROOT)
    .post(collectionController.createCollection)
    /**
     * @api {GET} /api/collection
     * @desc Get My Collection
     * @access Private
     * **/
    .get(collectionController.getMyCollection)
    .delete(collectionController.deleteCC);
/**
  * @api {PUT} /api/collection
  * @desc Update Collection
  * @access Private
  * **/
routes
    .route(PATH.ROOT + ":collectionid")
    .put(profile_1.upload.single("image"), collectionController.editCollection)
    /**
     * @api {DELETE} /api/collection
     * @desc Update Collection
     * @access Private
     * **/
    .delete(collectionController.deleteCollection);
routes
    .route(PATH.LIKE + "/:collectionid")
    .put(collectionController.likeCollection);
routes
    .route(PATH.NFT + "/:collectionid")
    .put(collectionController.addNFT);
routes
    .route(PATH.NFT + "/:collectionid/:nftid")
    .put(collectionController.removeNFT);
routes
    .route(PATH.NFT + "/:collectionid/:nftid")
    .put(collectionController.removeNFT);
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2Mucm91dGVzLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicm91dGVzL2NjL2NjLnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsZ0JBQU0sRUFBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBQzdDLDBEQUFzRDtBQUN0RCxvRUFBK0U7QUFDL0Usd0ZBQTBFO0FBQzFFLCtFQUFnRTtBQUNoRSxzRkFBc0Y7QUFDdEYsTUFBTSxJQUFJLEdBQUc7SUFDWCxJQUFJLEVBQUUsR0FBRztJQUNULElBQUksRUFBRSxPQUFPO0lBQ2IsTUFBTSxFQUFFLFNBQVM7SUFDakIsUUFBUSxFQUFFLGFBQWE7SUFDdkIsR0FBRyxFQUFFLE1BQU07Q0FDWixDQUFDO0FBQ0YsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxHQUFHLGdCQUFnQixDQUFDO0tBQ3ZDLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxpQkFBaUIsQ0FBQyxDQUFBO0FBQzlDLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsVUFBVSxHQUFHLEVBQUUsR0FBRztJQUN2RCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLFVBQVUsRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEVBQUUsRUFBRSxPQUFPLEVBQUUsNkJBQTZCLEVBQUUsQ0FBQyxDQUFDO0FBQzlGLENBQUMsQ0FBQyxDQUFBO0FBRUYsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDO0tBQ2xCLEdBQUcsQ0FBQyxJQUFBLCtCQUFRLEVBQUMsK0JBQVMsQ0FBQyxVQUFVLENBQUMsRUFBRSxvQkFBb0IsQ0FBQyxxQkFBcUIsQ0FBQyxDQUFBO0FBSWxGOztHQUVHO0FBQ0gsTUFBTSxDQUFDLEdBQUcsQ0FBQyw2Q0FBNEIsQ0FBQyxDQUFDO0FBRXpDOzs7O01BSU07QUFDTixNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUM7S0FDaEIsSUFBSSxDQUFDLG9CQUFvQixDQUFDLGdCQUFnQixDQUFDO0lBRTVDOzs7O1VBSU07S0FDTCxHQUFHLENBQUMsb0JBQW9CLENBQUMsZUFBZSxDQUFDO0tBQ3pDLE1BQU0sQ0FBQyxvQkFBb0IsQ0FBQyxRQUFRLENBQUMsQ0FBQTtBQUN4Qzs7OztPQUlPO0FBRVAsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLGVBQWUsQ0FBQztLQUNsQyxHQUFHLENBQUMsZ0JBQU0sQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLEVBQUUsb0JBQW9CLENBQUMsY0FBYyxDQUFDO0lBQ2pFOzs7O1VBSU07S0FDTCxNQUFNLENBQUMsb0JBQW9CLENBQUMsZ0JBQWdCLENBQUMsQ0FBQztBQUVqRCxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLEdBQUcsZ0JBQWdCLENBQUM7S0FDbkMsR0FBRyxDQUFDLG9CQUFvQixDQUFDLGNBQWMsQ0FBQyxDQUFBO0FBRTNDLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLEdBQUcsR0FBRyxnQkFBZ0IsQ0FBQztLQUNsQyxHQUFHLENBQUMsb0JBQW9CLENBQUMsTUFBTSxDQUFDLENBQUE7QUFFbkMsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxHQUFHLHVCQUF1QixDQUFDO0tBQ3pDLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxTQUFTLENBQUMsQ0FBQTtBQUV0QyxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEdBQUcsdUJBQXVCLENBQUM7S0FDekMsR0FBRyxDQUFDLG9CQUFvQixDQUFDLFNBQVMsQ0FBQyxDQUFBO0FBRXRDLGtCQUFlLE1BQU0sQ0FBQyJ9