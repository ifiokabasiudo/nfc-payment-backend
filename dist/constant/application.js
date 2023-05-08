"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constants = void 0;
const environments_1 = require("./environments");
exports.constants = {
    PORT: process.env.PORT || 4000,
    FRONTENDURL: environments_1.environments.DEV == environments_1.NODE_ENV ? process.env.USER_END_POINT_DEV :
        environments_1.environments.PROD == environments_1.NODE_ENV ? process.env.USER_END_POINT_MAINNET :
            environments_1.environments.TEST == environments_1.NODE_ENV ? process.env.USER_END_POINT_TESTNET :
                process.env.USER_END_POINT_TESTNET
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXBwbGljYXRpb24uanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJjb25zdGFudC9hcHBsaWNhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpREFBdUQ7QUFFMUMsUUFBQSxTQUFTLEdBQUc7SUFDdkIsSUFBSSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsSUFBSSxJQUFJLElBQUk7SUFDOUIsV0FBVyxFQUFFLDJCQUFZLENBQUMsR0FBRyxJQUFJLHVCQUFRLENBQUMsQ0FBQyxDQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsa0JBQWtCLENBQUEsQ0FBQztRQUMxRSwyQkFBWSxDQUFDLElBQUksSUFBSSx1QkFBUSxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLHNCQUFzQixDQUFDLENBQUM7WUFDbEUsMkJBQVksQ0FBQyxJQUFJLElBQUksdUJBQVEsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxzQkFBc0IsQ0FBQyxDQUFDO2dCQUNsRSxPQUFPLENBQUMsR0FBRyxDQUFDLHNCQUFzQjtDQUN6QyxDQUFDIn0=