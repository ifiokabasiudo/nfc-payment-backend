import { Request, Response } from "express";
import { level, logger } from "../../config/logger";
import * as accountRepo from "../../repository/account/account.repo";
import { getMyCollection1 } from "../../repository/collection/collection.repo";
import { IGetUserAuthInfoRequest } from "../../middleware/authentication";
import nftModel from "../../model/nft";
import { depositEmail } from "../../repository/auth/auth.repo";

import {
  badRequestError,
  serverError,
  successfulRequest,
  getOptionsPipelineJson,
  standardStructureStringToJson,
} from "../../utils/utility";

import { MulterRequest } from "../../service/multer/profile";
import fs from "fs";
import user from "../../model/user";

export const tx = async (req: Request, res: Response) => {
  logger.log(level.debug, `>> myAccount()`);
  try {
    let result;
    if (req?.body?.id) {
      result = await accountRepo.bal(req.body);
    } else {
      result = await accountRepo.tx(req.body);
    }
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< myAccount() error=${error}`);
    serverError(res, error);
  }
};

export const bal = async (req: Request, res: Response) => {
  logger.log(level.debug, `>> myAccount()`);
  try {
    const result = await accountRepo.bal(req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< myAccount() error=${error}`);
    serverError(res, error);
  }
};

export const recharge = async (req: IGetUserAuthInfoRequest, res: Response) => {
  logger.log(level.debug, `>> myAccount()`);
  const { id } = req.currentUser;
  try {
    const result = await accountRepo.recharge(id, req.body, req?.query?.type);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< myAccount() error=${error}`);
    serverError(res, error);
  }
};

export const withdraw = async (req: IGetUserAuthInfoRequest, res: Response) => {
  logger.log(level.debug, `>> withdraw()`);
  const { id } = req.currentUser;
  try {
    const result = await accountRepo.withdraw(id, req.body, req?.query?.type);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< withdraw() error=${error}`);
    serverError(res, error);
  }
};

export const myAccount = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> myAccount()`);
  const { id } = req.currentUser;
  const { contract_address } = req.query;
  try {
    const result = await accountRepo.userAccount(id, contract_address);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< myAccount() error=${error}`);
    serverError(res, error);
  }
};

export const wa = async (req: Request, res: Response) => {
  logger.log(level.debug, `>> myAccount()`);
  try {
    const result = await accountRepo.wa();
    if (result.error) {
      return badRequestError(res, result.message);
    }
    //return res.status(201).json({ data: result });
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< myAccount() error=${error}`);
    serverError(res, error);
  }
};

export const getUserDetails = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> getUserDetails()`);
  try {
    const result = await accountRepo.getUserProfile(req.query);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< getUserDetails() error=${error}`);
    serverError(res, error);
  }
};

export const getAllUsers = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> getAllUsers()`);
  const { id, role } = req.currentUser;
  if (role != "SUPERADMIN") {
    return badRequestError(res, "UNAUTHORIZED");
  }
  const extraParams = standardStructureStringToJson(req.query);
  const options = getOptionsPipelineJson(extraParams);
  try {
    const result = await accountRepo.getAllUsers(req.query, options);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getAllUsers() error=${error}`);
    serverError(res, error);
  }
};

export const getAllUsersEmail = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> getAllUsers()`);
  const { id, role } = req.currentUser;
  if (role != "SUPERADMIN") {
    return badRequestError(res, "UNAUTHORIZED");
  }
  const extraParams = standardStructureStringToJson(req.query);
  const options = getOptionsPipelineJson(extraParams);
  try {
    const result = await accountRepo.getAllUsersEmail(req.query, options);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getAllUsers() error=${error}`);
    serverError(res, error);
  }
};

export const getAllDeposits = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> getAllUsers()`);
  const { id, role } = req.currentUser;
  if (role != "SUPERADMIN") {
    return badRequestError(res, "UNAUTHORIZED");
  }
  const extraParams = standardStructureStringToJson(req.query);
  const options = getOptionsPipelineJson(extraParams);
  try {
    var result;
    if (req?.query?.W == "1") {
      result = await accountRepo.getAllWiths(req.query, options);
    } else {
      result = await accountRepo.getAllDeposits(req.query, options);
    }
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getAllUsers() error=${error}`);
    serverError(res, error);
  }
};

export const getUserDetails5 = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.debug, `>> getUserDetails()`);
  const { id } = req.currentUser;

  try {
    const result = await getMyCollection1(req.query, {}, id);
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getUserDetails() error=${error}`);
    serverError(res, error);
  }
};

export const editProfile = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> editProfile()`);
  const { id } = req.currentUser;

  try {
    console.log(req.body);
    let result = await uploadProfile(req);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    result = await uploadCoverImage(req);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    result = await accountRepo.editProfile(id, req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};

export const uploadVoucher = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> editProfile()`);
  const { id } = req.currentUser;

  try {
    console.log(req.body);
    let result = await uploadVoucherPic(req);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};

export const editProfileNoPics = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> editProfile()`);
  const { id, role } = req.currentUser;

  if (role != "SUPERADMIN" && req?.query?.id) {
    return badRequestError(res, "UNAUTHORIZED");
  }

  try {
    let result = await accountRepo.editProfile(
      req?.query?.id ? req?.query?.id : id,
      req.body
    );
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};
export const rechargeUpdate = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> editProfile()`);
  const { id, role } = req.currentUser;

  try {
    let result = await accountRepo.editRecharge(id, role, req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};

export const connectWallet = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> editProfile()`);
  const { id } = req.currentUser;
  try {
    const result = await accountRepo.connectWallet(id, req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};

export const convert = async (req: IGetUserAuthInfoRequest, res: Response) => {
  logger.log(level.info, `>> editProfile()`);
  const { id } = req.currentUser;
  try {
    const result = await accountRepo.convert(id, req.body);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, result);
  } catch (error) {
    logger.log(level.error, `<< editProfile() error=${error}`);
    serverError(res, error);
  }
};

export const uploadVoucherPic = async (req: IGetUserAuthInfoRequest) => {
  logger.log(level.info, `>> uploadProfile()`);
  const { id } = req.currentUser;
  try {
    const files: any = (req as MulterRequest).files;
    const file: any = files.image[0];

    if (file.size / (1024 * 1024) > 5) {
      const data = {
        error: true,
        message: "File size exceed maximum limit",
      };
      return data;
    }

    if (
      file &&
      file.mimetype !== "image/webp" &&
      file.mimetype !== "image/jpeg" &&
      file.mimetype !== "image/png"
    ) {
      const data = {
        error: true,
        message: "Only webp, jpeg ,png",
      };
      return data;
      //return badRequestError(res, "Only webp, jpeg ,png");
    }
    let result;
    if (req.body.W == "1") {
      result = await accountRepo.uploadWW(id, file, req.body);
    } else {
      result = await accountRepo.uploadV(id, file, req.body);
    }
    if (result.error) {
      fs.unlink(file.path, () => {
        console.log("successfully Deleted");
      });
      const data = {
        error: true,
        message: result.message,
      };
      return data;
    }

    return result;
  } catch (error) {
    logger.log(level.error, `<< uploadProfile() error=${error}`);
    const data = {
      error: false,
      message: "",
    };
    return data;
  }
};

export const uploadAppeal = async (
  req: IGetUserAuthInfoRequest,
  res: Response
) => {
  logger.log(level.info, `>> uploadProfile()`);
  const { id } = req.currentUser;
  try {
    const files: any = (req as MulterRequest).files;
    const file: any = files.image[0];
    /*if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));*/

    if (file.size / (1024 * 1024) > 5) {
      const data = {
        error: true,
        message: "File size exceed maximum limit",
      };
      return badRequestError(res, data.message);
    }

    if (
      file &&
      file.mimetype !== "image/webp" &&
      file.mimetype !== "image/jpeg" &&
      file.mimetype !== "image/png"
    ) {
      const data = {
        error: true,
        message: "Only webp, jpeg ,png",
      };
      return badRequestError(res, "Only webp, jpeg ,png");
    }
    const result = await accountRepo.uploadApp(file, req.body);
    if (result.error) {
      fs.unlink(file.path, () => {
        console.log("successfully Deleted");
      });
      const data = {
        error: true,
        message: result.message,
      };
      return badRequestError(res, data.message);
    }

    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< uploadProfile() error=${error}`);
    serverError(res, error);
  }
};
export const uploadProfile = async (req: IGetUserAuthInfoRequest) => {
  logger.log(level.info, `>> uploadProfile()`);
  const { id } = req.currentUser;
  try {
    const files: any = (req as MulterRequest).files;
    const file: any = files.avatar[0];

    if (file.size / (1024 * 1024) > 5) {
      const data = {
        error: true,
        message: "File size exceed maximum limit",
      };
      return data;
    }

    if (
      file &&
      file.mimetype !== "image/webp" &&
      file.mimetype !== "image/jpeg" &&
      file.mimetype !== "image/png"
    ) {
      const data = {
        error: true,
        message: "Only webp, jpeg ,png",
      };
      return data;
      //return badRequestError(res, "Only webp, jpeg ,png");
    }
    const result = await accountRepo.uploadProfile(id, file, req.body);
    if (result.error) {
      fs.unlink(file.path, () => {
        console.log("successfully Deleted");
      });
      const data = {
        error: true,
        message: result.message,
      };
      return data;
    }

    return result;
  } catch (error) {
    logger.log(level.error, `<< uploadProfile() error=${error}`);
    const data = {
      error: false,
      message: "",
    };
    return data;
  }
};
export const uploadCoverImage = async (req: IGetUserAuthInfoRequest) => {
  logger.log(level.info, `>> uploadCoverImage()`);
  const { id } = req.currentUser;
  try {
    const files: any = (req as MulterRequest).files;
    const file: any = files.coverImage[0];
    const result = await accountRepo.uploadCoverImage(id, file);
    if (result.error) {
      fs.unlink(file.path, () => {
        console.log("successfully Deleted");
      });
      return result;
    }
    return result;
  } catch (error) {
    logger.log(level.error, `<< uploadCoverImage() error=${error}`);
    const data = {
      error: false,
      message: "",
    };
    return data;
  }
};

export const getTrendingUsers = async (req: Request, res: Response) => {
  logger.log(level.debug, `>> getTrendingUsers()`);
  const extraParams = standardStructureStringToJson(req.query);
  const options = getOptionsPipelineJson(extraParams);
  try {
    const result = await accountRepo.getTrendingUsers(req.query, options);
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getTrendingUsers() error=${error}`);
    serverError(res, error);
  }
};

export const getStatistics = async (req: Request, res: Response) => {
  logger.log(level.debug, `>> getStatistics()`);
  try {
    const result = await accountRepo.getStatistics();
    if (result.error) {
      return badRequestError(res, result.message);
    }
    return successfulRequest(res, Object(result));
  } catch (error) {
    logger.log(level.error, `<< getStatistics() error=${error}`);
    serverError(res, error);
  }
};
