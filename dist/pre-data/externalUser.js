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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXh0ZXJuYWxVc2VyLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicHJlLWRhdGEvZXh0ZXJuYWxVc2VyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDZDQUFpRDtBQUNqRCx5REFBc0M7QUFDdEMsOENBQTJDO0FBRzNDLGdEQUFnRDtBQUNoRCx3Q0FBd0M7QUFDeEMsd0NBQXdDO0FBRWpDLE1BQU0sbUJBQW1CLEdBQUcsQ0FBTyxJQUFJLEVBQUUsRUFBRTtJQUNoRCxPQUFPLElBQUksT0FBTyxDQUFDLENBQUMsT0FBTyxFQUFFLE1BQU0sRUFBRSxFQUFFO1FBQ3JDLElBQUk7WUFDRixNQUFNLFNBQVMsR0FBRyxJQUFJLGNBQVMsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUN0QyxPQUFPLENBQUMsR0FBRyxDQUFDLG9CQUFvQixHQUFDLFNBQVMsQ0FBQyxFQUFFLENBQUMsQ0FBQTtZQUM5QyxNQUFNLFNBQVMsR0FBRyxPQUFPLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQ3BELE9BQU8sQ0FBQyxTQUFTLENBQUMsQ0FBQztTQUNwQjtRQUFDLE9BQU8sR0FBRyxFQUFFO1lBQ1osTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1NBQ2I7SUFDSCxDQUFDLENBQUMsQ0FBQztBQUNMLENBQUMsQ0FBQSxDQUFDO0FBWFcsUUFBQSxtQkFBbUIsdUJBVzlCO0FBRUYsQ0FBQyxHQUFTLEVBQUU7SUFDVixJQUFJO1FBQ0YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLG1CQUFtQixDQUFDLENBQUM7UUFDNUMsTUFBTSxlQUFlLEdBQUcsTUFBTSxJQUFBLGlCQUFPLEVBQUMsYUFBYSxDQUFDLENBQUM7UUFFckQsTUFBTSxZQUFZLEdBQUc7WUFDbkIsS0FBSyxFQUFFLGlCQUFpQjtZQUN4QixRQUFRLEVBQUUsT0FBTztZQUNqQixRQUFRLEVBQUUsZUFBZTtZQUN6QixnQkFBZ0IsRUFBRSxNQUFNO1lBQ3hCLE9BQU8sRUFBRSxPQUFPO1lBQ2hCLE1BQU0sRUFBRSxFQUFFO1lBQ1YsU0FBUyxFQUFDLFVBQVU7WUFDcEIsR0FBRyxFQUFFLE9BQU87WUFDWixJQUFJLEVBQUUsWUFBWTtZQUNsQixZQUFZLEVBQUUsT0FBTztZQUNyQixNQUFNLEVBQUUsUUFBUTtTQUNqQixDQUFBO1FBRUQsTUFBTSxTQUFTLEdBQUcsTUFBTSxjQUFTLENBQUMsSUFBSSxDQUFDLEVBQUMsS0FBSyxFQUFDLGlCQUFpQixFQUFDLENBQUMsQ0FBQztRQUNsRSxJQUFJLENBQUMsU0FBUyxJQUFJLFNBQVMsQ0FBQyxNQUFNLElBQUksQ0FBQyxFQUFFO1lBRXZDLE1BQU0sU0FBUyxHQUFHLE1BQU0sSUFBQSwyQkFBbUIsRUFBQyxZQUFZLENBQUMsQ0FBQztTQUUzRDtRQUNELE9BQU8sSUFBSSxDQUFDO0tBQ2I7SUFBQyxPQUFPLENBQUMsRUFBRTtRQUNWLGVBQU0sQ0FBQyxHQUFHLENBQUMsY0FBSyxDQUFDLEtBQUssRUFBRSwyQ0FBMkMsQ0FBQyxFQUFFLENBQUMsQ0FBQztLQUN6RTtBQUNILENBQUMsQ0FBQSxDQUFDLEVBQUUsQ0FBQyJ9