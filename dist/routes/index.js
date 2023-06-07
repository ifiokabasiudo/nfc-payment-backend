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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const routes = (0, express_1.Router)();
const account_routes_1 = __importDefault(require("./account/account.routes"));
const auth_routes_1 = __importDefault(require("./auth/auth.routes"));
const collection_routes_1 = __importDefault(require("./collection/collection.routes"));
const cc_routes_1 = __importDefault(require("./cc/cc.routes"));
const kyc_routes_1 = __importDefault(require("./kyc/kyc.routes"));
const accountController = __importStar(require("./../controller/account/account.controller"));
const PATH = {
    ROOT: "/",
    ACCOUNT: "/account",
    AUTH: "/auth",
    COLLECTION: "/collection",
    CC: "/cc",
    KYC: "/kyc"
};
routes.use(PATH.ACCOUNT, account_routes_1.default);
routes.use(PATH.AUTH, auth_routes_1.default);
routes.use(PATH.COLLECTION, collection_routes_1.default);
routes.use(PATH.CC, cc_routes_1.default);
routes.use(PATH.KYC, kyc_routes_1.default);
/**
 * Statistics
 */
routes.use(PATH.ROOT + "trendingcreators", accountController.getTrendingUsers);
exports.default = routes;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJyb3V0ZXMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLHFDQUFpQztBQUNqQyxNQUFNLE1BQU0sR0FBRyxJQUFBLGdCQUFNLEdBQUUsQ0FBQztBQUN4Qiw4RUFBcUQ7QUFDckQscUVBQTRDO0FBQzVDLHVGQUE4RDtBQUM5RCwrREFBc0M7QUFDdEMsa0VBQXlDO0FBQ3pDLDhGQUFnRjtBQUdoRixNQUFNLElBQUksR0FBRztJQUNYLElBQUksRUFBRSxHQUFHO0lBQ1QsT0FBTyxFQUFFLFVBQVU7SUFDbkIsSUFBSSxFQUFFLE9BQU87SUFDYixVQUFVLEVBQUUsYUFBYTtJQUN6QixFQUFFLEVBQUUsS0FBSztJQUNULEdBQUcsRUFBRSxNQUFNO0NBQ1osQ0FBQztBQUVGLE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLE9BQU8sRUFBRSx3QkFBYSxDQUFDLENBQUM7QUFDeEMsTUFBTSxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFLHFCQUFVLENBQUMsQ0FBQztBQUNsQyxNQUFNLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxVQUFVLEVBQUUsMkJBQWdCLENBQUMsQ0FBQztBQUM5QyxNQUFNLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxFQUFFLEVBQUUsbUJBQVEsQ0FBQyxDQUFDO0FBQzlCLE1BQU0sQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxvQkFBUyxDQUFDLENBQUM7QUFDaEM7O0dBRUc7QUFDSCxNQUFNLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLEdBQUcsa0JBQWtCLEVBQUUsaUJBQWlCLENBQUMsZ0JBQWdCLENBQUMsQ0FBQztBQUUvRSxrQkFBZSxNQUFNLENBQUMifQ==