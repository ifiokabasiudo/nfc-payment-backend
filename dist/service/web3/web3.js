"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.polygonProvider = exports.polygon1155Contract = exports.polygonContract = void 0;
const ethers_1 = require("ethers");
const environments_1 = require("../../constant/environments");
const polygonRPC = process.env.POLYGON_RPC;
exports.polygonContract = environments_1.environments.PROD == environments_1.NODE_ENV ? process.env.CONTRACT_ADDRESS_MAINNET :
    process.env.CONTRACT_ADDRESS_TESTNET;
exports.polygon1155Contract = process.env.RPC_1155_POLYGON;
exports.polygonProvider = new ethers_1.ethers.providers.JsonRpcProvider(polygonRPC);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoid2ViMy5qcyIsInNvdXJjZVJvb3QiOiIuL3NyYy8iLCJzb3VyY2VzIjpbInNlcnZpY2Uvd2ViMy93ZWIzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLG1DQUFnQztBQUNoQyw4REFBb0U7QUFFcEUsTUFBTSxVQUFVLEdBQUcsT0FBTyxDQUFDLEdBQUcsQ0FBQyxXQUFXLENBQUM7QUFDOUIsUUFBQSxlQUFlLEdBQUcsMkJBQVksQ0FBQyxJQUFJLElBQUksdUJBQVEsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyx3QkFBd0IsQ0FBQyxDQUFDO0lBQ2pHLE9BQU8sQ0FBQyxHQUFHLENBQUMsd0JBQXdCLENBQUM7QUFDNUIsUUFBQSxtQkFBbUIsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLGdCQUFnQixDQUFDO0FBRW5ELFFBQUEsZUFBZSxHQUFHLElBQUksZUFBTSxDQUFDLFNBQVMsQ0FBQyxlQUFlLENBQUMsVUFBVSxDQUFDLENBQUMifQ==