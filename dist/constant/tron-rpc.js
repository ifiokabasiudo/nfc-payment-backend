"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constants = void 0;
const environments_1 = require("./environments");
exports.constants = {
    TRON_PROVIDER: environments_1.environments.DEV == environments_1.NODE_ENV ? process.env.TRON_PROVIDER_TESTNET :
        environments_1.environments.PROD == environments_1.NODE_ENV ? process.env.TRON_PROVIDER :
            environments_1.environments.TEST == environments_1.NODE_ENV ? process.env.TRON_PROVIDER_TESTNET :
                process.env.TRON_PROVIDER_TESTNET
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJvbi1ycGMuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJjb25zdGFudC90cm9uLXJwYy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpREFBb0Q7QUFFdkMsUUFBQSxTQUFTLEdBQUc7SUFDdkIsYUFBYSxFQUNiLDJCQUFZLENBQUMsR0FBRyxJQUFJLHVCQUFRLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMscUJBQXFCLENBQUMsQ0FBQztRQUNoRSwyQkFBWSxDQUFDLElBQUksSUFBSSx1QkFBUSxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLGFBQWEsQ0FBQyxDQUFDO1lBQ3pELDJCQUFZLENBQUMsSUFBSSxJQUFJLHVCQUFRLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMscUJBQXFCLENBQUMsQ0FBQztnQkFDakUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUI7Q0FDeEMsQ0FBQyJ9