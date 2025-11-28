import { Router } from "express";
const routes = Router();
import accountRoutes from "./account/account.routes";
import authRoutes from "./auth/auth.routes";
import collectionRoutes from "./collection/collection.routes";
import ccRoutes from "./cc/cc.routes";
import kycRoutes from "./kyc/kyc.routes";
import * as accountController from "./../controller/account/account.controller";

 
const PATH = {
  ROOT: "/",
  ACCOUNT: "/account",
  AUTH: "/auth",
  COLLECTION: "/collection",
  CC: "/cc",
  KYC: "/kyc"
};

routes.use(PATH.ACCOUNT, accountRoutes);
routes.use(PATH.AUTH, authRoutes);
routes.use(PATH.COLLECTION, collectionRoutes);
routes.use(PATH.CC, ccRoutes);
routes.use(PATH.KYC, kycRoutes);
/**
 * Statistics
 */
routes.use(PATH.ROOT + "trendingcreators", accountController.getTrendingUsers);

export default routes;