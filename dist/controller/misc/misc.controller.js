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
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveContactUsDetails = exports.getCoin = exports.getCategory = void 0;
const logger_1 = require("../../config/logger");
const utility_1 = require("../../utils/utility");
const express_validator_1 = require("express-validator");
const miscRepo = __importStar(require("../../repository/misc/misc.repo"));
const getCategory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getCategory()`);
    try {
        const result = yield miscRepo.getCategory();
        // return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getCategory() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getCategory = getCategory;
const getCoin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> getCoin()`);
    try {
        const result = yield miscRepo.getCoin();
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< getCoin() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.getCoin = getCoin;
const saveContactUsDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.debug, `>> saveContactUsDetails()`);
    const errors = (0, express_validator_1.validationResult)(req);
    try {
        if (!errors.isEmpty()) {
            return (0, utility_1.badRequestError)(res, errors.array()[0].msg);
        }
        const result = yield miscRepo.saveContactUsDetails(req.body);
        //return res.status(201).json({ data: result });
        return (0, utility_1.successfulRequest)(res, Object(result));
    }
    catch (error) {
        logger_1.logger.log(logger_1.level.error, `<< saveContactUsDetails() error=${error}`);
        (0, utility_1.serverError)(res, error);
    }
});
exports.saveContactUsDetails = saveContactUsDetails;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWlzYy5jb250cm9sbGVyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsiY29udHJvbGxlci9taXNjL21pc2MuY29udHJvbGxlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUNBLGdEQUFvRDtBQUNwRCxpREFJNkI7QUFDN0IseURBQXFEO0FBRXJELDBFQUE0RDtBQUVyRCxNQUFNLFdBQVcsR0FBRyxDQUFPLEdBQVksRUFBRSxHQUFhLEVBQUUsRUFBRTtJQUM3RCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsa0JBQWtCLENBQUMsQ0FBQztJQUM1QyxJQUFJO1FBQ0EsTUFBTSxNQUFNLEdBQUcsTUFBTSxRQUFRLENBQUMsV0FBVyxFQUFFLENBQUM7UUFDNUMsaURBQWlEO1FBQ2pELE9BQU8sSUFBQSwyQkFBaUIsRUFBQyxHQUFHLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUE7S0FFaEQ7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNaLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLEtBQUssRUFBRSwwQkFBMEIsS0FBSyxFQUFFLENBQUMsQ0FBQztRQUMzRCxJQUFBLHFCQUFXLEVBQUMsR0FBRyxFQUFFLEtBQUssQ0FBQyxDQUFDO0tBQzNCO0FBQ0wsQ0FBQyxDQUFBLENBQUM7QUFYVyxRQUFBLFdBQVcsZUFXdEI7QUFFSyxNQUFNLE9BQU8sR0FBRyxDQUFPLEdBQVksRUFBRSxHQUFhLEVBQUUsRUFBRTtJQUN6RCxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsY0FBYyxDQUFDLENBQUM7SUFDeEMsSUFBSTtRQUNBLE1BQU0sTUFBTSxHQUFHLE1BQU0sUUFBUSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQ3hDLGdEQUFnRDtRQUNoRCxPQUFPLElBQUEsMkJBQWlCLEVBQUMsR0FBRyxFQUFFLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFBO0tBRWhEO0lBQUMsT0FBTyxLQUFLLEVBQUU7UUFDWixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsc0JBQXNCLEtBQUssRUFBRSxDQUFDLENBQUM7UUFDdkQsSUFBQSxxQkFBVyxFQUFDLEdBQUcsRUFBRSxLQUFLLENBQUMsQ0FBQztLQUMzQjtBQUNMLENBQUMsQ0FBQSxDQUFDO0FBWFcsUUFBQSxPQUFPLFdBV2xCO0FBRUssTUFBTSxvQkFBb0IsR0FBRyxDQUNoQyxHQUFZLEVBQ1osR0FBYSxFQUNmLEVBQUU7SUFDQSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsMkJBQTJCLENBQUMsQ0FBQztJQUNyRCxNQUFNLE1BQU0sR0FBRyxJQUFBLG9DQUFnQixFQUFDLEdBQUcsQ0FBQyxDQUFDO0lBQ3JDLElBQUk7UUFDQSxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxFQUFFO1lBQ25CLE9BQU8sSUFBQSx5QkFBZSxFQUFDLEdBQUcsRUFBRSxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUM7U0FDdEQ7UUFDRCxNQUFNLE1BQU0sR0FBRyxNQUFNLFFBQVEsQ0FBQyxvQkFBb0IsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDN0QsZ0RBQWdEO1FBQ2hELE9BQU8sSUFBQSwyQkFBaUIsRUFBQyxHQUFHLEVBQUUsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUE7S0FFaEQ7SUFBQyxPQUFPLEtBQUssRUFBRTtRQUNaLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLEtBQUssRUFBRSxtQ0FBbUMsS0FBSyxFQUFFLENBQUMsQ0FBQztRQUNwRSxJQUFBLHFCQUFXLEVBQUMsR0FBRyxFQUFFLEtBQUssQ0FBQyxDQUFDO0tBQzNCO0FBQ0wsQ0FBQyxDQUFBLENBQUM7QUFsQlcsUUFBQSxvQkFBb0Isd0JBa0IvQiJ9