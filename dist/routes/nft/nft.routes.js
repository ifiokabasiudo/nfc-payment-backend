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
const nftController = __importStar(require("../../controller/nft/nft.controller"));
const authentication_1 = require("../../middleware/authentication");
const multer_1 = require("../../service/multer/multer");
const nft_validator_1 = require("../../validator/nft.validator");
const nft_constant_1 = require("../../constant/validator/nft.constant");
const PATH = {
    ROOT: "/",
    DETAIL: "/detail",
    EXPLORE: "/explore",
    ADDNFT: "/generation",
    IPFSUPLOAD: "/ipfsupload",
    UPDATE: "/update",
    STOPSALE: "/stopsale",
    BURNNFT: "/burnnft",
    MYNFTARTWORK: "/mynftartwork",
    MYCREATEDNFT: "/mycreatednft",
    USERCREATEDNFT: "/usercreatednft",
    USERSNFTARTWORK: "/usersnftartwork",
    BROWSEBYCOLLECTION: "/browsebycollection",
    BIDHISTORY: "/bidhistory",
    BROWSEBOOKMARKED: "/browsebookmarked",
    TRENDINGNFTS: "/trendingnfts",
    LIKE: "/like",
    BOOKMARK: "/bookmark",
    OWNNERHISTORY: "/ownnerhistory",
    NFTHISTORY: "/nfthistory",
    FIXEDSALE: "/fixedsale/purchase",
    AUCTION: "/auction/placebid",
    MYBIDS: "/mybids",
    NFTINAUCTION: "/nftinauction",
};
/**
* @api {GET} /api/nft/browsebycollection
* @desc Get NFT by collection
* @access PRIVATE
* **/
routes
    .route(PATH.BROWSEBYCOLLECTION + "/:collectionid")
    .get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.browseByCollection);
routes.route(PATH.BROWSEBYCOLLECTION + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
/**
* @api {GET} /api/nft/usercreatednft
* @desc Get mynftartwork
* @access PUBLIC
* **/
routes
    .route(PATH.USERCREATEDNFT + "/:userid")
    .get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.getUserCreatedArtWork);
routes.route(PATH.USERCREATEDNFT + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
/**
* @api {GET} /api/nft/usersnftartwork
* @desc Get mynftartwork
* @access PUBLIC
* **/
routes
    .route(PATH.USERSNFTARTWORK + "/:userid")
    .get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.getUserAllOwnedNFT);
routes.route(PATH.USERSNFTARTWORK + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes
    .route(PATH.DETAIL + "/:nftid")
    .get(nftController.getArtWorkDetails);
routes.route(PATH.DETAIL + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes
    .route(PATH.NFTINAUCTION + "/:nftid")
    .get(nftController.getAuctionDetails);
routes.route(PATH.NFTINAUCTION + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes
    .route(PATH.BIDHISTORY + "/:nftid/:auctionid")
    .get(nftController.getBidHistory);
routes.route(PATH.BIDHISTORY + '/*/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes.route(PATH.BIDHISTORY + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
/**
 * @api {GET} /api/nft/explore
 * @desc Fetch Art work
 * @access Public
 * **/
routes.route(PATH.EXPLORE).get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.getAllArtWork);
/**
 * @api {GET} /api/nft/trendingnfts
 * @desc Fetch Art work
 * @access Public
 * **/
routes.route(PATH.TRENDINGNFTS).get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE1), nftController.getTrendingNFT);
/**
* @api {GET} /api/nft/ownershistory
* @desc Fetch Art work
* @access Public
* **/
routes.route(PATH.OWNNERHISTORY + "/:nftid").get(nftController.getOwnersHistory);
routes.route(PATH.OWNNERHISTORY + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
routes.route(PATH.NFTHISTORY + "/:nftid").get(nftController.getNFTHistory);
routes.route(PATH.NFTHISTORY + '/*').get(function (req, res) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request (Invalid Route)" });
});
/**

 * * User Authorization middleware
 */
routes.use(authentication_1.UserAuthenticationMiddleware);
/**
 * @api {PUT} /api/user/nft/like
 * @desc Users Likes an art work
 * @access Private
 * **/
routes
    .route(PATH.LIKE + "/:nftid")
    .put(nftController.likeNFT);
routes
    .route(PATH.MYBIDS)
    .get(nftController.getMyAllBids);
/**
* @api {PUT} /api/user/nft/bookmark
* @desc Users Bookmarks an art work
* @access Private
* **/
routes
    .route(PATH.BOOKMARK + "/:nftid")
    .put(nftController.bookmarkNFT);
/**
 * @api {POST} /api/nft/generation
 * @desc Upload Art work
 * @access Private
 * **/
routes
    .route(PATH.ADDNFT)
    .post(nftController.addArtWork);
/**
* @api {PUT} /api/nft/update
* @desc Update Art work
* @access Private
* **/
routes
    .route(PATH.UPDATE + "/:nftid")
    .put(nftController.editArtWork);
/**
* @api {PUT} /api/nft/stopsale
* @desc Stop Sale of NFT
* @access Private
* **/
routes
    .route(PATH.STOPSALE + "/:nftid")
    .put(nftController.stopArtWorkSale);
/**
 * @api {DEL} /api/nft/burnnft
 * @desc Burn of NFT
 * @access PRIVATE
 * **/
routes
    .route(PATH.BURNNFT + "/:nftid")
    .delete(nftController.burnNFT);
/**
* @api {GET} /api/nft/mynftartwork
* @desc Get mynftartwork
* @access PRIVATE
* **/
routes
    .route(PATH.MYNFTARTWORK)
    .get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.getMyAllArtWork);
/**
* @api {GET} /api/nft/mycreatednft
* @desc Get mynftartwork
* @access PRIVATE
* **/
routes
    .route(PATH.MYCREATEDNFT)
    .get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.getMyAllCreatedArtWork);
/**
 * @api {POST} /api/nft/ipfsupload
 * @desc Upload Art work details to ipfs
 * @access Private
 * **/
routes
    .route(PATH.IPFSUPLOAD)
    .post(multer_1.upload.array("file"), nftController.uploadToIPFS);
/**
 * @api {POST} /api/nft/auction/placebid
 * @desc Bid for NFT
 * @access Private
 * **/
//routes.route(PATH.AUCTION).post(nftController.purchaseArtWork);
/**
 * @api {POST} /api/nft/fixedsale/purchase
 * @desc Purchase Art
 * @access Private
 * **/
//routes.route(PATH.FIXEDSALE).post(nftController.purchaseArtWork);
/**
* @api {GET} /api/nft/browsebookmarked
* @desc Bookmarked nft
* @access Private
* **/
routes.route(PATH.BROWSEBOOKMARKED).get((0, nft_validator_1.validate)(nft_constant_1.constants.BROWSE3), nftController.browseByBookmarkedNFT);
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmZ0LnJvdXRlcy5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInJvdXRlcy9uZnQvbmZ0LnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsZ0JBQU0sRUFBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBQzdDLG1GQUFxRTtBQUNyRSxvRUFBK0U7QUFDL0Usd0RBQXFEO0FBRXJELGlFQUF5RDtBQUN6RCx3RUFBK0U7QUFFL0UsTUFBTSxJQUFJLEdBQUc7SUFDVCxJQUFJLEVBQUUsR0FBRztJQUNULE1BQU0sRUFBRSxTQUFTO0lBQ2pCLE9BQU8sRUFBRSxVQUFVO0lBQ25CLE1BQU0sRUFBRSxhQUFhO0lBQ3JCLFVBQVUsRUFBRSxhQUFhO0lBQ3pCLE1BQU0sRUFBRSxTQUFTO0lBQ2pCLFFBQVEsRUFBRSxXQUFXO0lBQ3JCLE9BQU8sRUFBRSxVQUFVO0lBQ25CLFlBQVksRUFBRSxlQUFlO0lBQzdCLFlBQVksRUFBRSxlQUFlO0lBQzdCLGNBQWMsRUFBRSxpQkFBaUI7SUFDakMsZUFBZSxFQUFFLGtCQUFrQjtJQUNuQyxrQkFBa0IsRUFBRSxxQkFBcUI7SUFDekMsVUFBVSxFQUFFLGFBQWE7SUFDekIsZ0JBQWdCLEVBQUUsbUJBQW1CO0lBQ3JDLFlBQVksRUFBRSxlQUFlO0lBQzdCLElBQUksRUFBRSxPQUFPO0lBQ2IsUUFBUSxFQUFFLFdBQVc7SUFDckIsYUFBYSxFQUFFLGdCQUFnQjtJQUMvQixVQUFVLEVBQUUsYUFBYTtJQUN6QixTQUFTLEVBQUUscUJBQXFCO0lBQ2hDLE9BQU8sRUFBRSxtQkFBbUI7SUFDNUIsTUFBTSxFQUFFLFNBQVM7SUFDakIsWUFBWSxFQUFFLGVBQWU7Q0FDaEMsQ0FBQztBQUVGOzs7O0tBSUs7QUFDTCxNQUFNO0tBQ0QsS0FBSyxDQUFDLElBQUksQ0FBQyxrQkFBa0Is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