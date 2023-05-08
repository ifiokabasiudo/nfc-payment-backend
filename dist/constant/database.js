"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constants = void 0;
const environments_1 = require("./environments");
exports.constants = {
    MONGO_URL: environments_1.environments.DEV == environments_1.NODE_ENV ? process.env.MONGO_URL_DEV :
        environments_1.environments.PROD == environments_1.NODE_ENV ? process.env.MONGO_URL_PROD :
            environments_1.environments.TEST == environments_1.NODE_ENV ? process.env.MONGO_URL_TEST :
                process.env.MONGO_URL_TEST
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGF0YWJhc2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJjb25zdGFudC9kYXRhYmFzZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxpREFBb0Q7QUFFdkMsUUFBQSxTQUFTLEdBQUc7SUFDdkIsU0FBUyxFQUNULDJCQUFZLENBQUMsR0FBRyxJQUFJLHVCQUFRLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUM7UUFDeEQsMkJBQVksQ0FBQyxJQUFJLElBQUksdUJBQVEsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxjQUFjLENBQUMsQ0FBQztZQUMxRCwyQkFBWSxDQUFDLElBQUksSUFBSSx1QkFBUSxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxDQUFDO2dCQUMxRCxPQUFPLENBQUMsR0FBRyxDQUFDLGNBQWM7Q0FDakMsQ0FBQyJ9