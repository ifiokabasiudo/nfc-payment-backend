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
const miscController = __importStar(require("../../controller/misc/misc.controller"));
const express_validator_1 = require("express-validator");
const PATH = {
    COIN: "/coin",
    CATEGORY: "/category",
    CONTACTUS: "/contactus",
};
/**
 * @api {GET} /api/misc/category
 * @desc Get Category List
 * @access Public
 * **/
routes.route(PATH.CATEGORY).get(miscController.getCategory);
/**
* @api {GET} /api/misc/category
* @desc Get Coin List
* @access Public
* **/
routes.route(PATH.COIN).get(miscController.getCoin);
/**
 * @api {POST} /api/misc/contactus
 * @desc Save contact us details
 * @access Public
 * **/
routes.route(PATH.CONTACTUS).post([
    (0, express_validator_1.body)("name", "Name is required").not().isEmpty(),
    (0, express_validator_1.body)("email", "Valid Email Address is Required").isEmail(),
    (0, express_validator_1.body)("subject", "Subject length must be less than 200 characters and Not Empty").not().isEmpty()
        .isLength({ max: 200 }),
    (0, express_validator_1.body)("message", "Message length must be less than 500 characters and Not Empty").not().isEmpty()
        .isLength({ max: 500 })
], miscController.saveContactUsDetails);
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWlzYy5yb3V0ZXMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyb3V0ZXMvbWlzYy9taXNjLnJvdXRlcy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEscUNBQWlDO0FBQ2pDLE1BQU0sTUFBTSxHQUFHLElBQUEsZ0JBQU0sRUFBQyxFQUFFLFdBQVcsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0FBQzdDLHNGQUF3RTtBQUN4RSx5REFBeUM7QUFHekMsTUFBTSxJQUFJLEdBQUc7SUFDVCxJQUFJLEVBQUUsT0FBTztJQUNiLFFBQVEsRUFBRSxXQUFXO0lBQ3JCLFNBQVMsRUFBRSxZQUFZO0NBQ3hCLENBQUM7QUFFSjs7OztNQUlNO0FBQ0wsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxXQUFXLENBQUMsQ0FBQztBQUU1RDs7OztLQUlLO0FBQ04sTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxPQUFPLENBQUMsQ0FBQztBQUVwRDs7OztNQUlNO0FBQ0wsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsSUFBSSxDQUMvQjtJQUNDLElBQUEsd0JBQUksRUFBQyxNQUFNLEVBQUUsa0JBQWtCLENBQUMsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxPQUFPLEVBQUU7SUFDaEQsSUFBQSx3QkFBSSxFQUFDLE9BQU8sRUFBRSxpQ0FBaUMsQ0FBQyxDQUFDLE9BQU8sRUFBRTtJQUMxRCxJQUFBLHdCQUFJLEVBQUMsU0FBUyxFQUFDLCtEQUErRCxDQUFDLENBQUMsR0FBRyxFQUFFLENBQUMsT0FBTyxFQUFFO1NBQzlGLFFBQVEsQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztJQUN2QixJQUFBLHdCQUFJLEVBQUMsU0FBUyxFQUFDLCtEQUErRCxDQUFDLENBQUMsR0FBRyxFQUFFLENBQUMsT0FBTyxFQUFFO1NBQzlGLFFBQVEsQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztDQUN2QixFQUFDLGNBQWMsQ0FBQyxvQkFBb0IsQ0FBQyxDQUFDO0FBRTFDLGtCQUFlLE1BQU0sQ0FBQyJ9