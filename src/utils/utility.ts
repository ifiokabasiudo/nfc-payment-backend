import { Response } from "express";
import HTTPStatus from "http-status";
import bcrypt from "bcryptjs";
// import crypto from "crypto";
import CryptoJS from "crypto-js";
import { constants as ERROR_CONST } from "../constant/error";
import qs from "qs";

// const key = Buffer.from(process.env.ENCRYPTION_KEY, "hex") as any;;
// const iv = Buffer.from(process.env.IV_KEY, "hex") as any;
// const CryptoJS = require("crypto-js");

const key = CryptoJS.enc.Hex.parse("eb48aeb502991ecfeb1faffeb7061b182ada9d38c058f960b5f0daf4b81a6ea6");
const iv  = CryptoJS.enc.Hex.parse("c3acaffb0f442004a81cb2db75d45776");


interface errorObject {
  statuscode: number;
  body: any;
  message: string;
}

interface susObject {
  error: boolean;
  data?: [object];
  message: string;
}


interface errorResponseJson {
  error: errorObject;
}

export const createErrorResponseJSON = (error: errorObject) => {
  const errorResponse = { error };
  return errorResponse;
};

export const sendJSONResponse = (
  res: Response,
  statusCode: number,
  data: errorResponseJson
) => {
  res.status(statusCode).json(data.error);
};

export const standardStructureStringToJson = (queryString: any) => {
  return qs.parse(queryString);
};

export const getOptionsPipelineJson = (extraParams: any) => {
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

export const getOptionsJson = (extraParams: any) => {
  const json = { limit: 0, skip: 0, page: 0, sort: "" };
  if (extraParams.limit) {
    json.limit = Number(extraParams.limit);
  }
  if (extraParams.page) {
    json.page = Number(extraParams.page);
  }
  if (extraParams.sort) {
    json.sort = extraParams.sort;
  } else {
    json.sort = "-updatedAt";
  }
  return json;
};

export const serverError = (res: Response, errors: any) => {
  let code: number, response: errorResponseJson;
  console.log(errors)
  if (processMongooseError(errors)) {
    res.status(400).json({ statuscode: 400, body: "", message: "Bad Request"});

  }


  code = HTTPStatus.INTERNAL_SERVER_ERROR;
  const data: errorObject = {
    statuscode: code,
    body: "",
    message: ERROR_CONST.ERROR_500_MESSAGE,
  };
  response = createErrorResponseJSON(data);
  return sendJSONResponse(res, code, response);
};

export const badRequestError = (res: Response, errors: string) => {
  let code: number, response: errorResponseJson;
  code = HTTPStatus.BAD_REQUEST;
  const data = { statuscode: code, body: "", message: errors };
  response = createErrorResponseJSON(data);

  return sendJSONResponse(res, code, response);
};

export const successfulRequest = (res: Response, data: susObject) => {
  let code: number, response: errorResponseJson;
  code = 200;
  const ress = { statuscode: code, body: data.data ? data.data : "", message: data.message };
  response = createErrorResponseJSON(ress);

  return sendJSONResponse(res, code, response);
};

export const encrypt = async (data: string) => {
  const salt = await bcrypt.genSalt(10);
  let mystr = await bcrypt.hash(data, salt);
  return mystr;
};

export const decrypt = async (data: string, hashData: string) => {
  const match = await bcrypt.compare(data, hashData);
  return match;
};

// export const encryptText = (text: string) => {
//   let cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
//   let encrypted = cipher.update(text);
//   encrypted = Buffer.concat([encrypted, cipher.final()]);
//   let encryptedData = encrypted.toString("hex");
//   return encryptedData;
// };
// export function encryptText(text: string) {
//   const encrypted = CryptoJS.AES.encrypt(text, CryptoJS.enc.Hex.parse(key), {
//     iv: CryptoJS.enc.Hex.parse(iv),
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });

//   return encrypted.toString(); // Base64 output
// }
export function encryptText(text: string) {
  const encrypted = CryptoJS.AES.encrypt(text, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return encrypted.ciphertext.toString(CryptoJS.enc.Hex); // return hex
}

export function decryptText(hexCipherText: string) {
  const encryptedWords = CryptoJS.enc.Hex.parse(hexCipherText);

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: encryptedWords },
    key,
    { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
  );

  return decrypted.toString(CryptoJS.enc.Utf8);
}



// export const decryptText = (text: string) => {
//   if (text === null || typeof text === "undefined") return text;
//   let encryptedText = Buffer.from(text, "hex");
//   let decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(key), iv);
//   let decrypted = decipher.update(encryptedText);
//   decrypted = Buffer.concat([decrypted, decipher.final()]);
//   return decrypted.toString();
// };
// export function decryptText(cipherText: string) {
//   const decrypted = CryptoJS.AES.decrypt(cipherText, CryptoJS.enc.Hex.parse(key), {
//     iv: CryptoJS.enc.Hex.parse(iv),
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });

//   return decrypted.toString(CryptoJS.enc.Utf8);
// }




export const authError = (res: Response) => {
  let code: number, response: errorResponseJson;

  code = HTTPStatus.UNAUTHORIZED;
  const data = {
    statuscode: code,
    body: "",
    message: ERROR_CONST.ERROR_401_MESSAGE
  };
  response = createErrorResponseJSON(data);
  return sendJSONResponse(res, code, response);
};

export const regexSpecialChar = (search: string) => {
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

const processMongooseError = function (err) {
  if (err.name == "MongoError") {
    // mongo db error
    return true;
  } else if (err.name == "MongoServerError") {
    // mongoose error
    return true;
  } else if (err.name == "CastError") {
    // mongoose error
    return true;
  } else {
    return false;
  }
}
