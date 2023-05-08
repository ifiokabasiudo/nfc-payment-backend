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
const collectionController = __importStar(require("../../controller/collection/collection.controller"));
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
    .post(profile_1.upload.single("image"), collectionController.createCollection)
    /**
     * @api {GET} /api/collection
     * @desc Get My Collection
     * @access Private
     * **/
    .get(collectionController.getMyCollection);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbGVjdGlvbi5yb3V0ZXMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyb3V0ZXMvY29sbGVjdGlvbi9jb2xsZWN0aW9uLnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsZ0JBQU0sRUFBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBQzdDLDBEQUFzRDtBQUN0RCxvRUFBK0U7QUFDL0Usd0dBQTBGO0FBQzFGLCtFQUFnRTtBQUNoRSxzRkFBc0Y7QUFDdEYsTUFBTSxJQUFJLEdBQUc7SUFDWCxJQUFJLEVBQUUsR0FBRztJQUNULElBQUksRUFBRSxPQUFPO0lBQ2IsTUFBTSxFQUFFLFNBQVM7SUFDakIsUUFBUSxFQUFFLGFBQWE7SUFDdkIsR0FBRyxFQUFFLE1BQU07Q0FDWixDQUFDO0FBQ0YsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxHQUFHLGdCQUFnQixDQUFDO0tBQ3ZDLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxpQkFBaUIsQ0FBQyxDQUFBO0FBQzlDLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsVUFBVSxHQUFHLEVBQUUsR0FBRztJQUN2RCxHQUFHLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyxFQUFFLFVBQVUsRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFLEVBQUUsRUFBRSxPQUFPLEVBQUUsNkJBQTZCLEVBQUUsQ0FBQyxDQUFDO0FBQzlGLENBQUMsQ0FBQyxDQUFBO0FBRUYsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDO0tBQ2xCLEdBQUcsQ0FBQyxJQUFBLCtCQUFRLEVBQUMsK0JBQVMsQ0FBQyxVQUFVLENBQUMsRUFBRSxvQkFBb0IsQ0FBQyxxQkFBcUIsQ0FBQyxDQUFBO0FBSWxGOztHQUVHO0FBQ0gsTUFBTSxDQUFDLEdBQUcsQ0FBQyw2Q0FBNEIsQ0FBQyxDQUFDO0FBRXpDOzs7O01BSU07QUFDTixNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUM7S0FDaEIsSUFBSSxDQUFDLGdCQUFNLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxFQUFFLG9CQUFvQixDQUFDLGdCQUFnQixDQUFDO0lBRXBFOzs7O1VBSU07S0FDTCxHQUFHLENBQUMsb0JBQW9CLENBQUMsZUFBZSxDQUFDLENBQUE7QUFDNUM7Ozs7T0FJTztBQUVQLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLElBQUksR0FBRyxlQUFlLENBQUM7S0FDbEMsR0FBRyxDQUFDLGdCQUFNLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxFQUFFLG9CQUFvQixDQUFDLGNBQWMsQ0FBQztJQUNqRTs7OztVQUlNO0tBQ0wsTUFBTSxDQUFDLG9CQUFvQixDQUFDLGdCQUFnQixDQUFDLENBQUM7QUFFakQsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxHQUFHLGdCQUFnQixDQUFDO0tBQ25DLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxjQUFjLENBQUMsQ0FBQTtBQUUzQyxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEdBQUcsZ0JBQWdCLENBQUM7S0FDbEMsR0FBRyxDQUFDLG9CQUFvQixDQUFDLE1BQU0sQ0FBQyxDQUFBO0FBRW5DLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLEdBQUcsR0FBRyx1QkFBdUIsQ0FBQztLQUN6QyxHQUFHLENBQUMsb0JBQW9CLENBQUMsU0FBUyxDQUFDLENBQUE7QUFFdEMsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxHQUFHLHVCQUF1QixDQUFDO0tBQ3pDLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxTQUFTLENBQUMsQ0FBQTtBQUV0QyxrQkFBZSxNQUFNLENBQUMifQ==