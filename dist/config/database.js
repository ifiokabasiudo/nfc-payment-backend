"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("./logger");
const database_1 = require("../constant/database");
const URL = database_1.constants.MONGO_URL;
const MONGO_OPTIONS = {
    useUnifiedTopology: true,
    useNewUrlParser: true,
    socketTimeoutMS: 30000,
    autoIndex: false,
};
mongoose_1.default
    .connect(URL, MONGO_OPTIONS)
    .then((result) => {
    logger_1.logger.log(logger_1.level.info, `Successfully connected to db at ${URL}`);
})
    .catch((err) => {
    logger_1.logger.log(logger_1.level.error, `connection error while connection at ${URL}`);
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGF0YWJhc2UuanMiLCJzb3VyY2VSb290IjoiLi9zcmMvIiwic291cmNlcyI6WyJjb25maWcvZGF0YWJhc2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSx3REFBZ0M7QUFDaEMscUNBQXlDO0FBQ3pDLG1EQUE2RDtBQUU3RCxNQUFNLEdBQUcsR0FBRyxvQkFBUSxDQUFDLFNBQVMsQ0FBQztBQUUvQixNQUFNLGFBQWEsR0FBRztJQUNwQixrQkFBa0IsRUFBRSxJQUFJO0lBQ3hCLGVBQWUsRUFBRSxJQUFJO0lBQ3JCLGVBQWUsRUFBRSxLQUFLO0lBQ3RCLFNBQVMsRUFBRSxLQUFLO0NBQ2pCLENBQUM7QUFFRixrQkFBUTtLQUNMLE9BQU8sQ0FBQyxHQUFHLEVBQUUsYUFBYSxDQUFDO0tBQzNCLElBQUksQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFO0lBQ2YsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsSUFBSSxFQUFFLG1DQUFtQyxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQ25FLENBQUMsQ0FBQztLQUNELEtBQUssQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO0lBQ2IsZUFBTSxDQUFDLEdBQUcsQ0FBQyxjQUFLLENBQUMsS0FBSyxFQUFFLHdDQUF3QyxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQ3pFLENBQUMsQ0FBQyxDQUFDIn0=