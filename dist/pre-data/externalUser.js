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
exports.addExternalUserData = void 0;
const logger_1 = require("../config/logger");
const user_1 = __importDefault(require("../model/user"));
const utility_1 = require("../utils/utility");
//import categoryModel from "../model/category";
//import coinModel from "../model/coin";
//import userModel from "../model/user";
(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        logger_1.logger.log(logger_1.level.info, `Pre External User`);
        const encryptPassword = yield (0, utility_1.encrypt)('admin123456');
        const externalUser = {
            email: "admin@admin.com",
            username: "admin",
            password: encryptPassword,
            securityPassword: '1234',
            address: "admin",
            wallet: {},
            kycStatus: 'ACCEPTED',
            uid: "admin",
            role: "SUPERADMIN",
            authProvider: "EMAIL",
            status: "ACTIVE",
        };
        const userExist = yield user_1.default.find({ email: 'admin@admin.com' });
        if (!userExist || userExist.length <= 0) {
            const addedUser = yield (0, exports.addExternalUserData)(externalUser);
        }
        return true;
    }
    catch (e) {
        logger_1.logger.log(logger_1.level.error, `Error During adding user predata error: ${e}`);
    }
}))();
const addExternalUserData = (user) => __awaiter(void 0, void 0, void 0, function* () {
    return new Promise((resolve, reject) => {
        try {
            const userAdded = new user_1.default(user);
            console.log("External User ID: " + userAdded.id);
            const addedUser = Promise.resolve(userAdded.save());
            resolve(addedUser);
        }
        catch (err) {
            reject(err);
        }
    });
});
exports.addExternalUserData = addExternalUserData;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXh0ZXJuYWxVc2VyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicHJlLWRhdGEvZXh0ZXJuYWxVc2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDZDQUFpRDtBQUNqRCx5REFBc0M7QUFDdEMsOENBQTJDO0FBRzNDLGdEQUFnRDtBQUNoRCx3Q0FBd0M7QUFDeEMsd0NBQXdDO0FBRXhDLENBQUMsR0FBUyxFQUFFO0lBQ1YsSUFBSTtRQUNGLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLElBQUksRUFBRSxtQkFBbUIsQ0FBQyxDQUFDO1FBQzVDLE1BQU0sZUFBZSxHQUFHLE1BQU0sSUFBQSxpQkFBTyxFQUFDLGFBQWEsQ0FBQyxDQUFDO1FBRXJELE1BQU0sWUFBWSxHQUFHO1lBQ25CLEtBQUssRUFBRSxpQkFBaUI7WUFDeEIsUUFBUSxFQUFFLE9BQU87WUFDakIsUUFBUSxFQUFFLGVBQWU7WUFDekIsZ0JBQWdCLEVBQUUsTUFBTTtZQUN4QixPQUFPLEVBQUUsT0FBTztZQUNoQixNQUFNLEVBQUUsRUFBRTtZQUNWLFNBQVMsRUFBQyxVQUFVO1lBQ3BCLEdBQUcsRUFBRSxPQUFPO1lBQ1osSUFBSSxFQUFFLFlBQVk7WUFDbEIsWUFBWSxFQUFFLE9BQU87WUFDckIsTUFBTSxFQUFFLFFBQVE7U0FDakIsQ0FBQTtRQUVELE1BQU0sU0FBUyxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQyxFQUFDLEtBQUssRUFBQyxpQkFBaUIsRUFBQyxDQUFDLENBQUM7UUFDbEUsSUFBSSxDQUFDLFNBQVMsSUFBSSxTQUFTLENBQUMsTUFBTSxJQUFJLENBQUMsRUFBRTtZQUV2QyxNQUFNLFNBQVMsR0FBRyxNQUFNLElBQUEsMkJBQW1CLEVBQUMsWUFBWSxDQUFDLENBQUM7U0FFM0Q7UUFDRCxPQUFPLElBQUksQ0FBQztLQUNiO0lBQUMsT0FBTyxDQUFDLEVBQUU7UUFDVixlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsMkNBQTJDLENBQUMsRUFBRSxDQUFDLENBQUM7S0FDekU7QUFDSCxDQUFDLENBQUEsQ0FBQyxFQUFFLENBQUM7QUFFRSxNQUFNLG1CQUFtQixHQUFHLENBQU8sSUFBSSxFQUFFLEVBQUU7SUFDaEQsT0FBTyxJQUFJLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtRQUNyQyxJQUFJO1lBQ0YsTUFBTSxTQUFTLEdBQUcsSUFBSSxjQUFTLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDdEMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxvQkFBb0IsR0FBQyxTQUFTLENBQUMsRUFBRSxDQUFDLENBQUE7WUFDOUMsTUFBTSxTQUFTLEdBQUcsT0FBTyxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxFQUFFLENBQUMsQ0FBQztZQUNwRCxPQUFPLENBQUMsU0FBUyxDQUFDLENBQUM7U0FDcEI7UUFBQyxPQUFPLEdBQUcsRUFBRTtZQUNaLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQztTQUNiO0lBQ0gsQ0FBQyxDQUFDLENBQUM7QUFDTCxDQUFDLENBQUEsQ0FBQztBQVhXLFFBQUEsbUJBQW1CLHVCQVc5QiJ9