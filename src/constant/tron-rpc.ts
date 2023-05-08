import {environments,NODE_ENV} from "./environments"

export const constants = {
  TRON_PROVIDER: 
  environments.DEV == NODE_ENV ? process.env.TRON_PROVIDER_TESTNET :
    environments.PROD == NODE_ENV ? process.env.TRON_PROVIDER :
      environments.TEST == NODE_ENV ? process.env.TRON_PROVIDER_TESTNET :
        process.env.TRON_PROVIDER_TESTNET
};
