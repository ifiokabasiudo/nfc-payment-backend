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
const collectionController = __importStar(require("../../controller/kyc/kyc.controller"));
const kycController = __importStar(require("../../controller/account/account.controller"));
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
    .put(profile_1.upload.fields([{
        name: 'avatar', maxCount: 3
    }, {
        name: 'coverImage', maxCount: 3
    }]), kycController.editProfile)
    /**
     * @api {GET} /api/collection
     * @desc Get My Collection
     * @access Private
     * **/
    .get((0, collection_validator_1.validate)(collection_constant_1.constants.SORTPARAMS), collectionController.getMyCollection);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia3ljLnJvdXRlcy5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInJvdXRlcy9reWMva3ljLnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsZ0JBQU0sRUFBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBQzdDLDBEQUFzRDtBQUN0RCxvRUFBK0U7QUFDL0UsMEZBQTRFO0FBQzVFLDJGQUE2RTtBQUM3RSwrRUFBZ0U7QUFDaEUsc0ZBQXNGO0FBQ3RGLE1BQU0sSUFBSSxHQUFHO0lBQ1gsSUFBSSxFQUFFLEdBQUc7SUFDVCxJQUFJLEVBQUUsT0FBTztJQUNiLE1BQU0sRUFBRSxTQUFTO0lBQ2pCLFFBQVEsRUFBRSxhQUFhO0lBQ3ZCLEdBQUcsRUFBRSxNQUFNO0NBQ1osQ0FBQztBQUNGLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLFFBQVEsR0FBRyxnQkFBZ0IsQ0FBQztLQUN2QyxHQUFHLENBQUMsb0JBQW9CLENBQUMsaUJBQWlCLENBQUMsQ0FBQTtBQUM5QyxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxRQUFRLEdBQUcsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLFVBQVUsR0FBRyxFQUFFLEdBQUc7SUFDdkQsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxVQUFVLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFLEVBQUUsT0FBTyxFQUFFLDZCQUE2QixFQUFFLENBQUMsQ0FBQztBQUM5RixDQUFDLENBQUMsQ0FBQTtBQUVGLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQztLQUNsQixHQUFHLENBQUMsSUFBQSwrQkFBUSxFQUFDLCtCQUFTLENBQUMsVUFBVSxDQUFDLEVBQUUsb0JBQW9CLENBQUMscUJBQXFCLENBQUMsQ0FBQTtBQUlsRjs7R0FFRztBQUNILE1BQU0sQ0FBQyxHQUFHLENBQUMsNkNBQTRCLENBQUMsQ0FBQztBQUV6Qzs7OztNQUlNO0FBQ04sTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDO0tBQ2hCLEdBQUcsQ0FBQyxnQkFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBQ2xCLElBQUksRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFLENBQUM7S0FDNUIsRUFBRTtRQUNELElBQUksRUFBRSxZQUFZLEVBQUUsUUFBUSxFQUFFLENBQUM7S0FDaEMsQ0FBQyxDQUFDLEVBQUMsYUFBYSxDQUFDLFdBQVcsQ0FBQztJQUU5Qjs7OztVQUlNO0tBQ0wsR0FBRyxDQUFDLElBQUEsK0JBQVEsRUFBQywrQkFBUyxDQUFDLFVBQVUsQ0FBQyxFQUFFLG9CQUFvQixDQUFDLGVBQWUsQ0FBQyxDQUFBO0FBQzVFOzs7O09BSU87QUFFUCxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLEdBQUcsZUFBZSxDQUFDO0tBQ2xDLEdBQUcsQ0FBQyxnQkFBTSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsRUFBRSxvQkFBb0IsQ0FBQyxjQUFjLENBQUM7SUFDakU7Ozs7VUFJTTtLQUNMLE1BQU0sQ0FBQyxvQkFBb0IsQ0FBQyxnQkFBZ0IsQ0FBQyxDQUFDO0FBRWpELE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLElBQUksR0FBRyxnQkFBZ0IsQ0FBQztLQUNuQyxHQUFHLENBQUMsb0JBQW9CLENBQUMsY0FBYyxDQUFDLENBQUE7QUFFM0MsTUFBTTtLQUNILEtBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxHQUFHLGdCQUFnQixDQUFDO0tBQ2xDLEdBQUcsQ0FBQyxvQkFBb0IsQ0FBQyxNQUFNLENBQUMsQ0FBQTtBQUVuQyxNQUFNO0tBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEdBQUcsdUJBQXVCLENBQUM7S0FDekMsR0FBRyxDQUFDLG9CQUFvQixDQUFDLFNBQVMsQ0FBQyxDQUFBO0FBRXRDLE1BQU07S0FDSCxLQUFLLENBQUMsSUFBSSxDQUFDLEdBQUcsR0FBRyx1QkFBdUIsQ0FBQztLQUN6QyxHQUFHLENBQUMsb0JBQW9CLENBQUMsU0FBUyxDQUFDLENBQUE7QUFFdEMsa0JBQWUsTUFBTSxDQUFDIn0=