import { logger, level } from "../config/logger";
import { addExternalUserData } from "../service/category_coin.service";
import userModel from "../model/user";
import { encrypt } from "../utils/utility";

(async () => {
  try {
    logger.log(level.info, `Pre External User`);
    const encryptPassword = await encrypt('admin123456');

    const externalUser = {
      email: "admin@admin.com",
      username: "admin",
      password: encryptPassword,
      securityPassword: '1234',
      address: "admin",
      wallet: {},
      kycStatus:'ACCEPTED',
      uid: "admin",
      role: "SUPERADMIN",
      authProvider: "EMAIL",
      status: "ACTIVE",
    }

    const userExist = await userModel.find({email:'admin@admin.com'});
    if (!userExist || userExist.length <= 0) {

      const addedUser = await addExternalUserData(externalUser);

    }
    return true;
  } catch (e) {
    logger.log(level.error, `Error During adding user predata error: ${e}`);
  }
})();
