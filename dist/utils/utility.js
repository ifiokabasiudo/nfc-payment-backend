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
exports.regexSpecialChar = exports.authError = exports.decryptText = exports.encryptText = exports.decrypt = exports.encrypt = exports.successfulRequest = exports.badRequestError = exports.serverError = exports.getOptionsJson = exports.getOptionsPipelineJson = exports.standardStructureStringToJson = exports.sendJSONResponse = exports.createErrorResponseJSON = void 0;
const http_status_1 = __importDefault(require("http-status"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const error_1 = require("../constant/error");
const qs_1 = __importDefault(require("qs"));
const key = Buffer.from(process.env.ENCRYPTION_KEY, "hex");
const iv = Buffer.from(process.env.IV_KEY, "hex");
const createErrorResponseJSON = (error) => {
    const errorResponse = { error };
    return errorResponse;
};
exports.createErrorResponseJSON = createErrorResponseJSON;
const sendJSONResponse = (res, statusCode, data) => {
    res.status(statusCode).json(data.error);
};
exports.sendJSONResponse = sendJSONResponse;
const standardStructureStringToJson = (queryString) => {
    return qs_1.default.parse(queryString);
};
exports.standardStructureStringToJson = standardStructureStringToJson;
const getOptionsPipelineJson = (extraParams) => {
    const json = { limit: 0, skip: 0 };
    if (extraParams.limit) {
        json.limit = Number(extraParams.limit);
    }
    if (extraParams.page || extraParams.limit) {
        let page = Number(extraParams.page);
        let limit = Number(extraParams.limit);
        json.skip = page > 0 ? (page - 1) * limit : 0;
        json.limit = limit;
    }
    return json;
};
exports.getOptionsPipelineJson = getOptionsPipelineJson;
const getOptionsJson = (extraParams) => {
    const json = { limit: 0, skip: 0, page: 0, sort: "" };
    if (extraParams.limit) {
        json.limit = Number(extraParams.limit);
    }
    if (extraParams.page) {
        json.page = Number(extraParams.page);
    }
    if (extraParams.sort) {
        json.sort = extraParams.sort;
    }
    else {
        json.sort = "-updatedAt";
    }
    return json;
};
exports.getOptionsJson = getOptionsJson;
const serverError = (res, errors) => {
    let code, response;
    console.log(errors);
    if (processMongooseError(errors)) {
        res.status(400).json({ statuscode: 400, body: "", message: "Bad Request" });
    }
    code = http_status_1.default.INTERNAL_SERVER_ERROR;
    const data = {
        statuscode: code,
        body: "",
        message: error_1.constants.ERROR_500_MESSAGE,
    };
    response = (0, exports.createErrorResponseJSON)(data);
    return (0, exports.sendJSONResponse)(res, code, response);
};
exports.serverError = serverError;
const badRequestError = (res, errors) => {
    let code, response;
    code = http_status_1.default.BAD_REQUEST;
    const data = { statuscode: code, body: "", message: errors };
    response = (0, exports.createErrorResponseJSON)(data);
    return (0, exports.sendJSONResponse)(res, code, response);
};
exports.badRequestError = badRequestError;
const successfulRequest = (res, data) => {
    let code, response;
    code = 200;
    const ress = { statuscode: code, body: data.data ? data.data : "", message: data.message };
    response = (0, exports.createErrorResponseJSON)(ress);
    return (0, exports.sendJSONResponse)(res, code, response);
};
exports.successfulRequest = successfulRequest;
const encrypt = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const salt = yield bcryptjs_1.default.genSalt(10);
    let mystr = yield bcryptjs_1.default.hash(data, salt);
    return mystr;
});
exports.encrypt = encrypt;
const decrypt = (data, hashData) => __awaiter(void 0, void 0, void 0, function* () {
    const match = yield bcryptjs_1.default.compare(data, hashData);
    return match;
});
exports.decrypt = decrypt;
const encryptText = (text) => {
    let cipher = crypto_1.default.createCipheriv("aes-256-cbc", key, iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    let encryptedData = encrypted.toString("hex");
    return encryptedData;
};
exports.encryptText = encryptText;
const decryptText = (text) => {
    if (text === null || typeof text === "undefined")
        return text;
    let encryptedText = Buffer.from(text, "hex");
    let decipher = crypto_1.default.createDecipheriv("aes-256-cbc", Buffer.from(key), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
};
exports.decryptText = decryptText;
const authError = (res) => {
    let code, response;
    code = http_status_1.default.UNAUTHORIZED;
    const data = {
        statuscode: code,
        body: "",
        message: error_1.constants.ERROR_401_MESSAGE
    };
    response = (0, exports.createErrorResponseJSON)(data);
    return (0, exports.sendJSONResponse)(res, code, response);
};
exports.authError = authError;
const regexSpecialChar = (search) => {
    if (search.includes("(")) {
        search = search.replace("(", "\\(");
    }
    if (search.includes(")")) {
        search = search.replace(")", "\\)");
    }
    if (search.includes("{")) {
        search = search.replace("{", "\\{");
    }
    if (search.includes("}")) {
        search = search.replace("}", "\\}");
    }
    if (search.includes("[")) {
        search = search.replace("[", "\\[");
    }
    if (search.includes("]")) {
        search = search.replace("]", "\\]");
    }
    if (search.includes(".")) {
        search = search.replace(".", "\\.");
    }
    if (search.includes("|")) {
        search = search.replace("|", "\\|");
    }
    if (search.includes("*")) {
        search = search.replace("*", "\\*");
    }
    if (search.includes("+")) {
        search = search.replace("+", "\\+");
    }
    if (search.includes('"')) {
        search = search.replace('"', '\\"');
    }
    if (search.includes("@")) {
        search = search.replace("@", "\\@");
    }
    return search;
};
exports.regexSpecialChar = regexSpecialChar;
const processMongooseError = function (err) {
    if (err.name == "MongoError") {
        // mongo db error
        return true;
    }
    else if (err.name == "MongoServerError") {
        // mongoose error
        return true;
    }
    else if (err.name == "CastError") {
        // mongoose error
        return true;
    }
    else {
        return false;
    }
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidXRpbGl0eS5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInV0aWxzL3V0aWxpdHkudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7O0FBQ0EsOERBQXFDO0FBQ3JDLHdEQUE4QjtBQUM5QixvREFBNEI7QUFDNUIsNkNBQTZEO0FBQzdELDRDQUFvQjtBQUVwQixNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsY0FBYyxFQUFFLEtBQUssQ0FBQyxDQUFDO0FBQzNELE1BQU0sRUFBRSxHQUFHLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxNQUFNLEVBQUUsS0FBSyxDQUFDLENBQUM7QUFtQjNDLE1BQU0sdUJBQXVCLEdBQUcsQ0FBQyxLQUFrQixFQUFFLEVBQUU7SUFDNUQsTUFBTSxhQUFhLEdBQUcsRUFBRSxLQUFLLEVBQUUsQ0FBQztJQUNoQyxPQUFPLGFBQWEsQ0FBQztBQUN2QixDQUFDLENBQUM7QUFIVyxRQUFBLHVCQUF1QiwyQkFHbEM7QUFFSyxNQUFNLGdCQUFnQixHQUFHLENBQzlCLEdBQWEsRUFDYixVQUFrQixFQUNsQixJQUF1QixFQUN2QixFQUFFO0lBQ0YsR0FBRyxDQUFDLE1BQU0sQ0FBQyxVQUFVLENBQUMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDO0FBQzFDLENBQUMsQ0FBQztBQU5XLFFBQUEsZ0JBQWdCLG9CQU0zQjtBQUVLLE1BQU0sNkJBQTZCLEdBQUcsQ0FBQyxXQUFnQixFQUFFLEVBQUU7SUFDaEUsT0FBTyxZQUFFLENBQUMsS0FBSyxDQUFDLFdBQVcsQ0FBQyxDQUFDO0FBQy9CLENBQUMsQ0FBQztBQUZXLFFBQUEsNkJBQTZCLGlDQUV4QztBQUVLLE1BQU0sc0JBQXNCLEdBQUcsQ0FBQyxXQUFnQixFQUFFLEVBQUU7SUFDekQsTUFBTSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUUsQ0FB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