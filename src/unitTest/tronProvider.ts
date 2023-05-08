
import TronProvider from '../service/web3/tron'

async function createWallet(){
    const wallet = await TronProvider.createRandom();
    console.log(wallet);
}

createWallet()