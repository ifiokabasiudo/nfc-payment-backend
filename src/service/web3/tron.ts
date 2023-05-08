
import { constants as PROVIDER } from '../../constant/tron-rpc'
import TronWeb from 'tronweb'
//import crypto from 'crypto'
import {environments,NODE_ENV} from "../../constant/environments"


//var privateKey = crypto.randomBytes(32).toString('hex');
//console.log("Private Key", privateKey);

const TRON_PROVIDER = PROVIDER.TRON_PROVIDER

const HttpProvider = TronWeb.providers.HttpProvider;
const fullNode = new HttpProvider(TRON_PROVIDER);
const solidityNode = new HttpProvider(TRON_PROVIDER);
const eventServer = new HttpProvider(TRON_PROVIDER);
const tronWeb = new TronWeb(fullNode,solidityNode,eventServer,'0ffd610130e0a81c2a2d5c42bafbfd5b0556a35ff97a52e6f6890989492924bd');
if(environments.PROD == NODE_ENV){
    tronWeb.setHeader({"TRON-PRO-API-KEY": process.env.TRON_API_KEY});
}

export default tronWeb