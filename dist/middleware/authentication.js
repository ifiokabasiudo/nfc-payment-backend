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
exports.UserAuthenticationMiddleware = void 0;
const express_http_context_1 = __importDefault(require("express-http-context"));
const logger_1 = require("../config/logger");
const jwt_auth_1 = __importDefault(require("../service/jwt_auth/jwt_auth"));
const user_1 = __importDefault(require("../model/user"));
const utility_1 = require("../utils/utility");
const auth = new jwt_auth_1.default();
const tokenLength = 2;
const AUTH_TYPE = "bearer";
const tokenSplitBy = " ";
const AUTHORIZATION_HEADER_NAME = "authorization";
const CURRENT_USER = "currentUser";
const UserAuthenticationMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const authorization = req.headers[AUTHORIZATION_HEADER_NAME];
    if (authorization) {
        let token = authorization.split(tokenSplitBy);
        let length = token.length;
        if (length == tokenLength && token[0].toLowerCase() === AUTH_TYPE) {
            let accessToken = token[1];
            try {
                const userData = yield auth.verifyToken(accessToken);
                logger_1.logger.log(logger_1.level.debug, `UserAuthenticationMiddleware()`);
                const [userDoc] = yield user_1.default.find({ email: userData.email });
                if (userDoc && userDoc.status.toString() === "ACTIVE") {
                    express_http_context_1.default.set("email", userData.email);
                    req[CURRENT_USER] = userData;
                    next();
                    return;
                }
                else {
                    logger_1.logger.log(logger_1.level.debug, `appAuthMiddleware userDoc=${JSON.stringify(userDoc)}`);
                }
            }
            catch (error) {
                if (error.toString().includes("jwt expired")) {
                    res.status(410).json({ statuscode: 410, body: "", message: "Token is expired" });
                }
                logger_1.logger.log(logger_1.level.error, `appAuthMiddleware ${error}`);
            }
        }
    }
    (0, utility_1.authError)(res);
});
exports.UserAuthenticationMiddleware = UserAuthenticationMiddleware;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXV0aGVudGljYXRpb24uanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJtaWRkbGV3YXJlL2F1dGhlbnRpY2F0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBLGdGQUErQztBQUMvQyw2Q0FBaUQ7QUFDakQsNEVBQW1EO0FBQ25ELHlEQUFzQztBQUV0Qyw4Q0FBNkM7QUFFN0MsTUFBTSxJQUFJLEdBQUcsSUFBSSxrQkFBTyxFQUFFLENBQUM7QUFDM0IsTUFBTSxXQUFXLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLE1BQU0sU0FBUyxHQUFHLFFBQVEsQ0FBQztBQUMzQixNQUFNLFlBQVksR0FBRyxHQUFHLENBQUM7QUFDekIsTUFBTSx5QkFBeUIsR0FBRyxlQUFlLENBQUM7QUFDbEQsTUFBTSxZQUFZLEdBQUcsYUFBYSxDQUFDO0FBWTVCLE1BQU0sNEJBQTRCLEdBQUcsQ0FDMUMsR0FBWSxFQUNaLEdBQWEsRUFDYixJQUFrQixFQUNsQixFQUFFO0lBQ0YsTUFBTSxhQUFhLEdBQUcsR0FBRyxDQUFDLE9BQU8sQ0FBQyx5QkFBeUIsQ0FBQyxDQUFDO0lBRzdELElBQUksYUFBYSxFQUFFO1FBRWpCLElBQUksS0FBSyxHQUFHLGFBQWEsQ0FBQyxLQUFLLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDOUMsSUFBSSxNQUFNLEdBQUcsS0FBSyxDQUFDLE1BQU0sQ0FBQztRQUcxQixJQUFJLE1BQU0sSUFBSSxXQUFXLElBQUksS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsRUFBRSxLQUFLLFNBQVMsRUFBRTtZQUNqRSxJQUFJLFdBQVcsR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFFM0IsSUFBSTtnQkFHRixNQUFNLFFBQVEsR0FBaUIsTUFBTSxJQUFJLENBQUMsV0FBVyxDQUFDLFdBQVcsQ0FBQyxDQUFDO2dCQUVuRSxlQUFNLENBQUMsR0FBRyxDQUFDLGNBQUssQ0FBQyxLQUFLLEVBQUUsZ0NBQWdDLENBQUMsQ0FBQztnQkFFMUQsTUFBTSxDQUFDLE9BQU8sQ0FBQyxHQUFHLE1BQU0sY0FBUyxDQUFDLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxRQUFRLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQztnQkFFbEUsSUFBSSxPQUFPLElBQUksT0FBTyxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsS0FBSyxRQUFRLEVBQUU7b0JBQ3JELDhCQUFXLENBQUMsR0FBRyxDQUFDLE9BQU8sRUFBRSxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7b0JBRXpDLEdBQUcsQ0FBQyxZQUFZLENBQUMsR0FBRyxRQUFRLENBQUM7b0JBQzdCLElBQUksRUFBRSxDQUFDO29CQUVQLE9BQU87aUJBQ1I7cUJBQU07b0JBRUwsZUFBTSxDQUFDLEdBQUcsQ0FDUixjQUFLLENBQUMsS0FBSyxFQUNYLDZCQUE2QixJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxFQUFFLENBQ3ZELENBQUM7aUJBQ0g7YUFDRjtZQUFDLE9BQU8sS0FBSyxFQUFFO2dCQUNkLElBQUksS0FBSyxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsQ0FBQyxhQUFhLENBQUMsRUFBRTtvQkFDNUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLENBQUMsRUFBRSxVQUFVLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxFQUFFLEVBQUUsT0FBTyxFQUFFLGtCQUFrQixFQUFFLENBQUMsQ0FBQztpQkFDbEY7Z0JBQ0QsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsS0FBSyxFQUFFLHFCQUFxQixLQUFLLEVBQUUsQ0FBQyxDQUFDO2FBQ3ZEO1NBQ0Y7S0FDRjtJQUNELElBQUEsbUJBQVMsRUFBQyxHQUFHLENBQUMsQ0FBQztBQUNqQixDQUFDLENBQUEsQ0FBQztBQWpEVyxRQUFBLDRCQUE0QixnQ0FpRHZDIn0=