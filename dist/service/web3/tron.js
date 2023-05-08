"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const tron_rpc_1 = require("../../constant/tron-rpc");
const tronweb_1 = __importDefault(require("tronweb"));
//import crypto from 'crypto'
const environments_1 = require("../../constant/environments");
//var privateKey = crypto.randomBytes(32).toString('hex');
//console.log("Private Key", privateKey);
const TRON_PROVIDER = tron_rpc_1.constants.TRON_PROVIDER;
const HttpProvider = tronweb_1.default.providers.HttpProvider;
const fullNode = new HttpProvider(TRON_PROVIDER);
const solidityNode = new HttpProvider(TRON_PROVIDER);
const eventServer = new HttpProvider(TRON_PROVIDER);
const tronWeb = new tronweb_1.default(fullNode, solidityNode, eventServer, '0ffd610130e0a81c2a2d5c42bafbfd5b0556a35ff97a52e6f6890989492924bd');
if (environments_1.environments.PROD == environments_1.NODE_ENV) {
    tronWeb.setHeader({ "TRON-PRO-API-KEY": process.env.TRON_API_KEY });
}
exports.default = tronWeb;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHJvbi5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInNlcnZpY2Uvd2ViMy90cm9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7O0FBQ0Esc0RBQStEO0FBQy9ELHNEQUE2QjtBQUM3Qiw2QkFBNkI7QUFDN0IsOERBQWlFO0FBR2pFLDBEQUEwRDtBQUMxRCx5Q0FBeUM7QUFFekMsTUFBTSxhQUFhLEdBQUcsb0JBQVEsQ0FBQyxhQUFhLENBQUE7QUFFNUMsTUFBTSxZQUFZLEdBQUcsaUJBQU8sQ0FBQyxTQUFTLENBQUMsWUFBWSxDQUFDO0FBQ3BELE1BQU0sUUFBUSxHQUFHLElBQUksWUFBWSxDQUFDLGFBQWEsQ0FBQyxDQUFDO0FBQ2pELE1BQU0sWUFBWSxHQUFHLElBQUksWUFBWSxDQUFDLGFBQWEsQ0FBQyxDQUFDO0FBQ3JELE1BQU0sV0FBVyxHQUFHLElBQUksWUFBWSxDQUFDLGFBQWEsQ0FBQyxDQUFDO0FBQ3BELE1BQU0sT0FBTyxHQUFHLElBQUksaUJBQU8sQ0FBQyxRQUFRLEVBQUMsWUFBWSxFQUFDLFdBQVcsRUFBQyxrRUFBa0UsQ0FBQyxDQUFDO0FBQ2xJLElBQUcsMkJBQVksQ0FBQyxJQUFJLElBQUksdUJBQVEsRUFBQztJQUM3QixPQUFPLENBQUMsU0FBUyxDQUFDLEVBQUMsa0JBQWtCLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxZQUFZLEVBQUMsQ0FBQyxDQUFDO0NBQ3JFO0FBRUQsa0JBQWUsT0FBTyxDQUFBIn0=