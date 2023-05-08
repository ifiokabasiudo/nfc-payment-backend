"use strict";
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
const logger_1 = require("../config/logger");
const category_coin_service_1 = require("../service/category_coin.service");
const category_1 = __importDefault(require("../model/category"));
const coin_1 = __importDefault(require("../model/coin"));
(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        logger_1.logger.log(logger_1.level.info, `Pre Category and coin`);
        const preCategory = [
            { id: 0, categoryName: "Picture" },
            { id: 1, categoryName: "Video" },
            { id: 2, categoryName: "Art" },
            { id: 3, categoryName: "Music" },
            { id: 4, categoryName: "EBOOK" },
            { id: 5, categoryName: "Webtoon" },
        ];
        const preCoin = [
            { id: 0, coinName: "ETH" },
            { id: 1, coinName: "MATIC" },
        ];
        const categoryExist = yield category_1.default.find({});
        const coinExist = yield coin_1.default.find({});
        if (!categoryExist || categoryExist.length <= 0) {
            const data = { category: preCategory };
            yield (0, category_coin_service_1.addCategoryData)(data);
        }
        if (!coinExist || coinExist.length <= 0) {
            const data = { coins: preCoin };
            yield (0, category_coin_service_1.addCoinData)(data);
        }
        return true;
    }
    catch (e) {
        logger_1.logger.log(logger_1.level.error, `Error During adding predata error: ${e}`);
    }
}))();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2F0ZWdvcnkuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJwcmUtZGF0YS9jYXRlZ29yeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBLDZDQUFpRDtBQUNqRCw0RUFBZ0Y7QUFDaEYsaUVBQThDO0FBQzlDLHlEQUFzQztBQUV0QyxDQUFDLEdBQVMsRUFBRTtJQUNWLElBQUk7UUFDRixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLENBQUMsQ0FBQztRQUNoRCxNQUFNLFdBQVcsR0FBRztZQUNsQixFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLFNBQVMsRUFBRTtZQUNsQyxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLE9BQU8sRUFBRTtZQUNoQyxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLEtBQUssRUFBRTtZQUM5QixFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLE9BQU8sRUFBRTtZQUNoQyxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLE9BQU8sRUFBRTtZQUNoQyxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsWUFBWSxFQUFFLFNBQVMsRUFBRTtTQUduQyxDQUFDO1FBQ0YsTUFBTSxPQUFPLEdBQUc7WUFDZCxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsUUFBUSxFQUFFLEtBQUssRUFBRTtZQUMxQixFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsUUFBUSxFQUFFLE9BQU8sRUFBRTtTQUU3QixDQUFDO1FBRUYsTUFBTSxhQUFhLEdBQUcsTUFBTSxrQkFBYSxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztRQUNuRCxNQUFNLFNBQVMsR0FBRyxNQUFNLGNBQVMsQ0FBQyxJQUFJLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDM0MsSUFBSSxDQUFDLGFBQWEsSUFBSSxhQUFhLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtZQUMvQyxNQUFNLElBQUksR0FBRyxFQUFFLFFBQVEsRUFBRSxXQUFXLEVBQUUsQ0FBQztZQUV2QyxNQUFNLElBQUEsdUNBQWUsRUFBQyxJQUFJLENBQUMsQ0FBQztTQUM3QjtRQUNELElBQUksQ0FBQyxTQUFTLElBQUksU0FBUyxDQUFDLE1BQU0sSUFBSSxDQUFDLEVBQUU7WUFDdkMsTUFBTSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLENBQUM7WUFFaEMsTUFBTSxJQUFBLG1DQUFXLEVBQUMsSUFBSSxDQUFDLENBQUM7U0FDekI7UUFDRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQUMsT0FBTyxDQUFDLEVBQUU7UUFDVixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsc0NBQXNDLENBQUMsRUFBRSxDQUFDLENBQUM7S0FDcEU7QUFDSCxDQUFDLENBQUEsQ0FBQyxFQUFFLENBQUMifQ==