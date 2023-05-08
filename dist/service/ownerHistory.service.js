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
exports.addOwnerHistory = void 0;
const nftOwnersHistory_1 = __importDefault(require("../model/nftOwnersHistory"));
const addOwnerHistory = (purchaseData) => __awaiter(void 0, void 0, void 0, function* () {
    return new Promise((resolve, reject) => {
        try {
            const ownerAdded = new nftOwnersHistory_1.default(purchaseData);
            const addedOwner = Promise.resolve(ownerAdded.save());
            resolve(addedOwner);
        }
        catch (err) {
            reject(err);
        }
    });
});
exports.addOwnerHistory = addOwnerHistory;
// export const addOwnerHistory1155 = async (purchaseData: PurchaseInput) => {
//   return new Promise((resolve, reject) => {
//     try {
//       const ownerAdded = new ownerPurchase1155Model(purchaseData);
//       const addedOwner = Promise.resolve(ownerAdded.save());
//       resolve(addedOwner);
//     } catch (err) {
//       reject(err);
//     }
//   });
// };
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoib3duZXJIaXN0b3J5LnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJzZXJ2aWNlL293bmVySGlzdG9yeS5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLGlGQUEwRDtBQWtCbkQsTUFBTSxlQUFlLEdBQUcsQ0FBTyxZQUEyQixFQUFFLEVBQUU7SUFDbkUsT0FBTyxJQUFJLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxNQUFNLEVBQUUsRUFBRTtRQUNyQyxJQUFJO1lBQ0YsTUFBTSxVQUFVLEdBQUcsSUFBSSwwQkFBaUIsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUN2RCxNQUFNLFVBQVUsR0FBRyxPQUFPLENBQUMsT0FBTyxDQUFDLFVBQVUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQ3RELE9BQU8sQ0FBQyxVQUFVLENBQUMsQ0FBQztTQUNyQjtRQUFDLE9BQU8sR0FBRyxFQUFFO1lBQ1osTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDO1NBQ2I7SUFDSCxDQUFDLENBQUMsQ0FBQztBQUNMLENBQUMsQ0FBQSxDQUFDO0FBVlcsUUFBQSxlQUFlLG1CQVUxQjtBQUVGLDhFQUE4RTtBQUM5RSw4Q0FBOEM7QUFDOUMsWUFBWTtBQUNaLHFFQUFxRTtBQUNyRSwrREFBK0Q7QUFDL0QsNkJBQTZCO0FBQzdCLHNCQUFzQjtBQUN0QixxQkFBcUI7QUFDckIsUUFBUTtBQUNSLFFBQVE7QUFDUixLQUFLIn0=