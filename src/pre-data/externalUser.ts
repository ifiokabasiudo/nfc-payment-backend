import { logger, level } from "../config/logger";
import userModel from "../model/user";
import { encrypt } from "../utils/utility";


//import categoryModel from "../model/category";
//import coinModel from "../model/coin";
//import userModel from "../model/user";

export const addExternalUserData = async (user) => {
  return new Promise((resolve, reject) => {
    try {
      const userAdded = new userModel(user);
      console.log("External User ID: "+userAdded.id)
      const addedUser = Promise.resolve(userAdded.save());
      resolve(addedUser);
    } catch (err) {
      reject(err);
    }
  });
};
 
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


