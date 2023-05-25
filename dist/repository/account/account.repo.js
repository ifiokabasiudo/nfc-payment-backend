"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStatistics = exports.getAllWiths = exports.getAllDeposits = exports.getAllUsersEmail = exports.getAllUsers = exports.getTrendingUsers = exports.uploadCoverPromise = exports.uploadCoverImage = exports.uploadProfilePromise = exports.uploadAppeal = exports.uploadW = exports.uploadVV = exports.uploadProfile = exports.uploadApp = exports.uploadWW = exports.uploadV = exports.getUserProfile = exports.convert = exports.connectWallet = exports.editProfile = exports.editRecharge = exports.checkUsername = exports.wa = exports.userAccount = exports.withdraw = exports.recharge = exports.tx = void 0;
const fs_1 = __importDefault(require("fs"));
const cron_1 = require("cron");
const logger_1 = require("../../config/logger");
const axios_1 = __importDefault(require("axios"));
const user_1 = __importDefault(require("../../model/user"));
const nft_1 = __importDefault(require("../../model/nft"));
const auth_repo_1 = require("../auth/auth.repo");
const nftOwnersHistory_1 = __importDefault(require("../../model/nftOwnersHistory"));
const tx_1 = __importDefault(require("../../model/tx"));
const withdraw_1 = __importDefault(require("../../model/withdraw"));
const deposit_1 = __importDefault(require("../../model/deposit"));
const usdt_1 = __importDefault(require("../../model/usdt"));
const utility_1 = require("../../utils/utility");
const cc_repo_1 = require("../cc/cc.repo");
const accountService = __importStar(require("../../service/account.service"));
const cloudinary = require("cloudinary").v2;
// Configuration
cloudinary.config({
    cloud_name: "smart-con",
    api_key: "919874887949427",
    api_secret: "FlI46UgypEiIfbNK8a2bwa-Ype8",
});
const tron_rpc_1 = require("../../constant/tron-rpc");
const cc_1 = __importDefault(require("../../model/cc"));
const nanoid_1 = require("nanoid");
const order_1 = __importDefault(require("../../model/order"));
const comission_1 = __importDefault(require("../../model/comission"));
const user_2 = __importDefault(require("../../model/user"));
const moment_1 = __importDefault(require("moment"));
const usdt_2 = __importDefault(require("../../model/usdt"));
const nanoid = (0, nanoid_1.customAlphabet)(process.env.CUSTOM_NUMBER, 6);
function runJob(newOrders, body, date) {
    // or                     formatDateMoment
    const job = new cron_1.CronJob(date, function () {
        return __awaiter(this, void 0, void 0, function* () {
            doSomething(newOrders);
        });
    });
    job.start();
    function doSomething(order1) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const newOrder = order1;
            const o = yield order_1.default.findOne({ orderId: newOrder.orderId });
            if (!((_a = o === null || o === void 0 ? void 0 : o.metaData) === null || _a === void 0 ? void 0 : _a.image) && (o === null || o === void 0 ? void 0 : o.status) == "ACTIVE") {
                // my code
                console.log("The answer to life, the universe, and everything!");
                const orderCreator = yield user_1.default.findOne({
                    uid: newOrder.creatorUid,
                });
                const newCreatorBalance = Number(orderCreator.balance) + Number(newOrder.amount);
                const newInTx = Number(orderCreator.balInSale) - Number(newOrder.amount);
                if (newInTx < 0) {
                    job.stop();
                    return;
                }
                else {
                    yield user_1.default.findOneAndUpdate({ uid: newOrder.creatorUid }, { balInSale: newInTx, balance: newCreatorBalance });
                    yield order_1.default.findOneAndUpdate({ orderId: newOrder.orderId }, { $set: { status: "CANCELLED" } });
                }
            }
            // stop task or job
            job.stop();
        });
    }
}
// {"TransactionType":"make","Amount":"2300","UID":"43A68A93","cardNumber":"1234567890","walletBalance":"10"}
const tx = (body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    if (body === null || body === void 0 ? void 0 : body.tx) {
        const record = body.tx;
        record.map((data) => __awaiter(void 0, void 0, void 0, function* () {
            const res = yield processTx(data);
            console.log(res);
        }));
        const data = {
            error: false,
            message: "Successful"
        };
        return data;
    }
    else {
        const res = yield processTx(body);
        return res;
    }
});
exports.tx = tx;
const processTx = ({ cardNumber, deviceId, amount, transactionType }) => __awaiter(void 0, void 0, void 0, function* () {
    const userData = yield user_1.default.find({
        //securityPassword: body.pin,
        uid: cardNumber,
        status: "ACTIVE",
        role: "USER",
        //kycStatus: "ACCEPTED",
    });
    const merchantData = yield user_1.default.find({
        uid: deviceId,
        status: "ACTIVE",
        role: "MERCHANT",
        //kycStatus: "ACCEPTED",
    });
    if (userData &&
        userData.length > 0 &&
        merchantData &&
        merchantData.length > 0) {
        let newUserBalance;
        let newMerchantBalance;
        let orderJson = {
            amount: amount,
        };
        if (transactionType == "make") {
            newUserBalance = Number(userData[0].balance) - Number(amount);
            newMerchantBalance = Number(merchantData[0].balance) + Number(amount);
            orderJson = Object.assign(Object.assign({}, orderJson), { senderUid: userData[0].uid, senderName: userData[0].username, receiverUid: merchantData[0].uid, receiverName: merchantData[0].username });
        }
        else if (transactionType == "receive") {
            newUserBalance = Number(userData[0].balance) + Number(amount);
            newMerchantBalance = Number(merchantData[0].balance) - Number(amount);
            orderJson = Object.assign(Object.assign({}, orderJson), { senderUid: merchantData[0].uid, senderName: merchantData[0].username, receiverUid: userData[0].uid, receiverName: userData[0].username });
        }
        else {
            const data = {
                error: true,
                message: "Invalid Operation",
            };
            return data;
        }
        yield (0, exports.editProfile)(userData[0]._id, {
            balance: newUserBalance,
        });
        yield (0, exports.editProfile)(merchantData[0]._id, {
            balance: newMerchantBalance,
        });
        // Transaction Recording
        const txNumber = nanoid(10);
        orderJson = Object.assign(Object.assign({}, orderJson), { txId: "TX" + txNumber, status: "SUCCESS" });
        const txM = new tx_1.default(orderJson);
        yield txM.save();
        const data = {
            error: false,
            message: "Successful",
            data: {
                userNewBalance: newUserBalance,
                deviceNewBalance: newMerchantBalance,
            },
        };
        return data;
    }
    else {
        const data = {
            error: true,
            message: "Invalid Credentials",
        };
        return data;
    }
});
const recharge = (_id, body, type) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    if (type == "WITHDRAW") {
        const sender = yield user_1.default.find({ _id });
        const channel = yield cc_1.default.find({ _id: sender[0].selectedChannel });
        const newBalance = Number(sender[0].balance);
        const newInSale = Number(sender[0].balInWithdrawal) + Number(body.amount);
        console.log(newBalance);
        yield (0, exports.editProfile)(sender[0]._id, {
            balance: newBalance,
            balInWithdrawal: newInSale,
        });
        const orderNumber = nanoid(15);
        const orderJson = {
            // creatorId: selected._id,
            // creatorUid: selected.uid,
            // creatorUsername: selected.username,
            creatorId: sender[0]._id,
            creatorUsername: sender[0].username,
            creatorUid: sender[0].uid,
            orderId: "B" + orderNumber,
            type: "WITHDRAW",
            collectionChannel: channel && channel.length > 0 ? channel[0] : null,
            amount: body.amount,
            status: body.status,
        };
        const newOrder = new order_1.default(orderJson);
        yield newOrder.save();
        const data = {
            error: false,
            message: "User Data fetched successfully",
            data: newOrder.orderId,
        };
        return data;
    }
    const userData = yield user_1.default.find({
        //_!id
        _id: { $ne: _id },
        selling: "1",
        status: "ACTIVE",
        kycStatus: "ACCEPTED",
    });
    if (userData && userData.length > 0 && type != "WITHDRAW") {
        const valid = [];
        userData.forEach((element) => {
            if (Number(element.balance) >= body.amount &&
                !(Number(element.balInSale) < 0)) {
                valid.push(element);
            }
        });
        if (valid.length <= 0) {
            const data = {
                error: true,
                message: "No matching order found",
            };
            return data;
        }
        const selected = valid[Math.floor(Math.random() * valid.length)];
        const sender = yield user_1.default.find({ _id });
        const channel = yield cc_1.default.find({ _id: selected.selectedChannel });
        console.log(sender[0].uid);
        console.log(selected.uid);
        if (sender[0].uid == selected.uid) {
            const data = {
                error: true,
                message: "You cant recharge from yourself",
                data: null,
            };
            return data;
        }
        const newBalance = Number(selected.balance) - Number(body.amount);
        const newInSale = Number(selected === null || selected === void 0 ? void 0 : selected.balInSale) + Number(body.amount);
        console.log(newBalance);
        yield (0, exports.editProfile)(selected._id, {
            balance: newBalance,
            balInSale: newInSale,
        });
        const orderNumber = nanoid(15);
        const orderJson = {
            creatorId: selected._id,
            creatorUid: selected.uid,
            creatorUsername: selected.username,
            endTime: (0, moment_1.default)(new Date()).add(30, "m").toDate(),
            startTime: new Date(),
            reqUid: sender[0].uid,
            reqUsername: sender[0].username,
            reqId: sender[0]._id,
            orderId: "S" + orderNumber,
            type: "RECHARGE",
            collectionChannel: channel && channel.length > 0 ? channel[0] : null,
            amount: body.amount,
        };
        const newOrder = new order_1.default(orderJson);
        yield newOrder.save();
        //    todayMoment
        runJob(newOrder, body, newOrder.endTime);
        const data = {
            error: false,
            message: "User Data fetched successfully",
            data: newOrder.orderId,
        };
        return data;
    }
    else {
        const data = {
            error: true,
            message: "No matching order found",
        };
        return data;
    }
});
exports.recharge = recharge;
const withdraw = (_id, body, type) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    const sender = yield user_1.default.find({ _id });
    const newBalance = Number(sender[0].balanceUSDT) - Number(body.amount);
    const newInSale = Number(sender[0].balInWithdrawUSDT) + Number(body.amount);
    console.log(newBalance);
    yield (0, exports.editProfile)(sender[0]._id, {
        balanceUSDT: newBalance.toString(),
        balInWithdrawUSDT: newInSale.toString(),
    });
    const orderNumber = nanoid(15);
    const orderJson = {
        reqId: sender[0]._id,
        reqUsername: sender[0].username,
        reqUid: sender[0].uid,
        orderId: "W" + orderNumber,
        amount: body.amount,
        type: body.amount,
        address: body.address,
        status: body.status,
    };
    const newOrder = new withdraw_1.default(orderJson);
    yield newOrder.save();
    (0, auth_repo_1.withEmail)(sender[0].uid, sender[0].username, body.amount);
    const data = {
        error: false,
        message: "User Data fetched successfully",
        data: newOrder.orderId,
    };
    return data;
});
exports.withdraw = withdraw;
const userAccount = (_id, contract_address) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    const userData = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (userData && userData.length > 0) {
        const channels = yield (0, cc_repo_1.getMyCollection)(userData[0]._id, {}, {}, null);
        console.log(contract_address);
        //await axios.get(`https://api.trongrid.io/v1/accounts/${userData[0].address}/transactions/trc20?limit=20&contract_address=${contract_address}&only_confirmed=true`)
        const userJson = {
            userId: userData[0]._id,
            uid: userData[0].uid,
            email: userData[0].email,
            firstName: userData[0].firstName,
            lastName: userData[0].lastName,
            username: userData[0].username,
            selling: userData[0].selling,
            securityPassword: userData[0].securityPassword,
            role: userData[0].role,
            balance: userData[0].balance,
            selectedChannel: userData[0].selectedChannel,
            kycStatus: userData[0].kycStatus,
            createdAt: userData[0].createdAt,
            updatedAt: userData[0].updatedAt,
            status: userData[0].status,
            mobileNumber: userData[0].mobileNumber,
        };
        const data = {
            error: false,
            message: "User Data fetched successfully",
            data: userJson,
        };
        return data;
    }
    const data = {
        error: true,
        message: "User not found",
    };
    return data;
});
exports.userAccount = userAccount;
const wa = () => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    const userData = yield user_1.default.find({
        uid: "admin",
        role: "SUPERADMIN",
        status: "ACTIVE",
    });
    if (userData && userData.length > 0) {
        //await axios.get(`https://api.trongrid.io/v1/accounts/${userData[0].address}/transactions/trc20?limit=20&contract_address=${contract_address}&only_confirmed=true`)
        const userJson = {
            mobileNumber: userData[0].mobileNumber,
            firstName: userData[0].firstName,
            rate: userData[0].rate,
            deploymentLink: userData[0].deploymentLink,
            lastName: userData[0].lastName,
            avatar: userData[0].avatar,
        };
        const data = {
            error: false,
            message: "User Data fetched successfully",
            data: userJson,
        };
        return data;
    }
    const data = {
        error: true,
        message: "User not found",
    };
    return data;
});
exports.wa = wa;
const checkUsername = (username) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> checkUsername()`);
    //checking username exists
    const existUsername = yield user_1.default.findOne({
        username: username.toLocaleLowerCase(),
    });
    if (existUsername) {
        const data = {
            error: false,
            body: { available: false },
            message: "Username is not Available",
        };
        return data;
    }
    else {
        const data = {
            error: false,
            body: { available: true },
            message: "Username is Available",
        };
        return data;
    }
});
exports.checkUsername = checkUsername;
function runJob1(body, date, uid) {
    // or                     formatDateMoment
    const job = new cron_1.CronJob(date, function () {
        return __awaiter(this, void 0, void 0, function* () {
            doSomething();
        });
    });
    job.start();
    function doSomething() {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const o = yield order_1.default.findOne({ orderId: body.orderId });
            if (!((_a = o === null || o === void 0 ? void 0 : o.metaData) === null || _a === void 0 ? void 0 : _a.image) && (o === null || o === void 0 ? void 0 : o.status) != "OPEN" && uid == (o === null || o === void 0 ? void 0 : o.reqUid)) {
                // my code
                console.log("The answer to life, the universe, and everything!");
                yield order_1.default.findOneAndUpdate({ orderId: body.orderId }, {
                    $set: {
                        status: "OPEN",
                        reqUid: null,
                        reqUsername: null,
                        reqId: null,
                    },
                });
            }
            // stop task or job
            job.stop();
        });
    }
}
const editRecharge = (_id, role, body) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    let updateData = {};
    if (body.status) {
        let userExist;
        if (role == "SUPERADMIN") {
            userExist = yield order_1.default.find({
                orderId: body.orderId,
            });
            if ((body === null || body === void 0 ? void 0 : body.status) == "CANCELLED") {
                const orderCreator = yield user_1.default.findOne({
                    uid: userExist[0].creatorUid,
                });
                const newCreatorBalance = Number(orderCreator.balance) + Number(userExist[0].amount);
                if (userExist[0].type == "RECHARGE") {
                    const newInTx = Number(orderCreator.balInSale) - Number(userExist[0].amount);
                    yield user_1.default.findOneAndUpdate({ uid: userExist[0].creatorUid }, { balInSale: newInTx, balance: newCreatorBalance });
                }
                else {
                    const newInTx = Number(orderCreator.balInWithdrawal) - Number(userExist[0].amount);
                    yield user_1.default.findOneAndUpdate({ uid: userExist[0].creatorUid }, { balInWithdrawal: newInTx });
                }
                yield order_1.default.findOneAndUpdate({ orderId: body.orderId }, { $set: { status: "CANCELLED" } });
                const data = {
                    error: false,
                    message: "Order Updated Successfully",
                };
                return data;
            }
        }
        else {
            userExist = yield order_1.default.find({
                orderId: body.orderId,
                creatorId: _id,
            });
        }
        if ((((_a = userExist[0]) === null || _a === void 0 ? void 0 : _a.status) == "ACTIVE" && body.status == "SUCCESS") ||
            (((_b = userExist[0]) === null || _b === void 0 ? void 0 : _b.status) == "APPEALED" &&
                body.status == "SUCCESS" &&
                role == "SUPERADMIN")) {
            // get amount and add to creatorUserID
            // subtract amount from req.in transaction
            const orderCreator = yield user_1.default.findOne({
                uid: userExist[0].creatorUid,
            });
            const orderReqtee = yield user_1.default.findOne({ uid: userExist[0].reqUid });
            let creatorNewBal;
            let ordereeNewBal;
            let creatorInBal;
            if (userExist[0].type == "RECHARGE") {
                creatorNewBal =
                    Number(orderCreator.balance) +
                        (Number(userExist[0].amount) * 2) / 100;
                ordereeNewBal =
                    Number(orderReqtee.balance) + Number(userExist[0].amount);
                creatorInBal =
                    Number(orderCreator.balInSale) - Number(userExist[0].amount);
            }
            else {
                creatorNewBal = Number(orderCreator.balance);
                ordereeNewBal =
                    Number(orderReqtee.balance) +
                        Number(userExist[0].amount) +
                        (Number(userExist[0].amount) * 2) / 100;
                creatorInBal =
                    Number(orderCreator.balInWithdrawal) - Number(userExist[0].amount);
            }
            let commission;
            if (userExist[0].type == "RECHARGE") {
                commission = orderCreator.commission
                    ? Number(orderCreator.commission) +
                        (Number(userExist[0].amount) * 2) / 100
                    : (Number(userExist[0].amount) * 2) / 100;
                const com = new comission_1.default({
                    toUid: userExist[0].creatorUid,
                    amount: (Number(userExist[0].amount) * 2) / 100,
                    orderId: body.orderId,
                });
                yield com.save();
            }
            else {
                commission = orderReqtee.commission
                    ? Number(orderReqtee.commission) +
                        (Number(userExist[0].amount) * 2) / 100
                    : (Number(userExist[0].amount) * 2) / 100;
                const com = new comission_1.default({
                    toUid: userExist[0].reqUid,
                    amount: (Number(userExist[0].amount) * 2) / 100,
                    orderId: body.orderId,
                });
                yield com.save();
            }
            if (userExist[0].type == "RECHARGE") {
                yield user_1.default.findOneAndUpdate({ uid: userExist[0].creatorUid }, { balInSale: creatorInBal, balance: creatorNewBal, commission });
                yield user_1.default.findOneAndUpdate({ uid: userExist[0].reqUid }, { balance: ordereeNewBal });
            }
            else {
                yield user_1.default.findOneAndUpdate({ uid: userExist[0].creatorUid }, { balInWithdrawal: creatorInBal, balance: creatorNewBal });
                yield user_1.default.findOneAndUpdate({ uid: userExist[0].reqUid }, { balance: ordereeNewBal, commission });
            }
            updateData = Object.assign(Object.assign({}, updateData), { status: body.status });
        }
        else if ((!userExist || userExist.length <= 0) &&
            body.status == "ACTIVE") {
            const sender = yield user_1.default.find({
                _id,
            });
            const endTime = (0, moment_1.default)(new Date()).add(30, "m").toDate();
            updateData = Object.assign(Object.assign({}, updateData), { endTime, startTime: new Date(), reqUid: sender[0].uid, reqUsername: sender[0].username, reqId: sender[0]._id, status: body.status });
            runJob1(body, endTime, sender[0].uid);
        }
        else if (!userExist || userExist.length <= 0) {
            const data = {
                error: true,
                message: "Order not found",
            };
            return data;
        }
    }
    if (body.metaData) {
        updateData = Object.assign(Object.assign({}, updateData), { metaData: body.metaData });
    }
    yield order_1.default.findOneAndUpdate({ orderId: body.orderId }, { $set: updateData });
    const data = {
        error: false,
        message: "Profile Updated Successfully",
    };
    return data;
});
exports.editRecharge = editRecharge;
function runWithJob(startDate, date, id) {
    // or                     formatDateMoment
    const job = new cron_1.CronJob(date, function () {
        return __awaiter(this, void 0, void 0, function* () {
            doSomething();
        });
    });
    job.start();
    function doSomething() {
        return __awaiter(this, void 0, void 0, function* () {
            const o = yield user_1.default.findOne({ _id: id });
            if (startDate.toString() == o.mStartTime.toString() && o.mining == "1") {
                // my code
                console.log("The answer to life, the universe, and everything!");
                yield user_1.default.findOneAndUpdate({ _id: id }, {
                    $set: {
                        withdrawable: "1",
                    },
                });
            }
            // stop task or job
            job.stop();
        });
    }
}
function diff_hours(dt2, dt1) {
    var diff = (dt2.getTime() - dt1.getTime()) / 1000;
    diff /= 60 * 60;
    return Math.abs(diff);
}
function runMining(startDate, id) {
    // or                     formatDateMoment
    console.log(">> Run Mining");
    const job = new cron_1.CronJob("1 * * * *", function () {
        return __awaiter(this, void 0, void 0, function* () {
            doSomething();
        });
    });
    job.start();
    function doSomething() {
        return __awaiter(this, void 0, void 0, function* () {
            const o = yield user_1.default.findOne({ _id: id });
            console.log(">> Get User");
            console.log(startDate, o.mStartTime, o.mining);
            console.log(startDate.toString() == o.mStartTime.toString());
            console.log(o.mining == "1");
            if (startDate.toString() == o.mStartTime.toString() && o.mining == "1") {
                // my code
                const perIncrease = (0.416 / 100) * diff_hours(new Date(), startDate);
                console.log("Difference " + diff_hours(new Date(), startDate));
                const balUsdt = o.balanceUSDT;
                const reward = Number(balUsdt) * perIncrease;
                const newBal = Number(balUsdt) + reward;
                yield user_1.default.findOneAndUpdate({ _id: id }, {
                    $set: {
                        balanceUSDT: newBal,
                        rewardUSDT: reward,
                    },
                });
            }
        });
    }
}
const editProfile = (_id, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const userExist = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    let updateData = {};
    if (body.username) {
        if (body.username.indexOf(" ") >= 0) {
            const data = {
                error: true,
                message: "Username cannot have spaces",
            };
            return data;
        }
        const usernameAvailable = yield (0, exports.checkUsername)(body.username);
        if (!usernameAvailable.body.available) {
            const data = {
                error: true,
                message: "Username is taken",
            };
            return data;
        }
        updateData = Object.assign(Object.assign({}, updateData), { username: body.username });
    }
    if (body.bio && body.bio.length > 500) {
        const data = {
            error: true,
            message: "Bio length must be less than 500 characters",
        };
        return data;
    }
    if (body.selling) {
        updateData = Object.assign(Object.assign({}, updateData), { selling: body.selling });
    }
    if (body.balInWithdrawal) {
        updateData = Object.assign(Object.assign({}, updateData), { balInWithdrawal: body.balInWithdrawal });
    }
    if (body.balInWithdrawUSDT) {
        updateData = Object.assign(Object.assign({}, updateData), { balInWithdrawUSDT: body.balInWithdrawUSDT });
    }
    if (body.balanceUSDT) {
        updateData = Object.assign(Object.assign({}, updateData), { balanceUSDT: body.balanceUSDT });
    }
    if (body.selectedChannel) {
        updateData = Object.assign(Object.assign({}, updateData), { selectedChannel: body.selectedChannel });
    }
    if (body.balInSale) {
        updateData = Object.assign(Object.assign({}, updateData), { balInSale: body.balInSale });
    }
    if (body.balance) {
        updateData = Object.assign(Object.assign({}, updateData), { balance: body.balance });
    }
    if (body.rate) {
        updateData = Object.assign(Object.assign({}, updateData), { rate: body.rate });
    }
    if (body.deploymentLink) {
        updateData = Object.assign(Object.assign({}, updateData), { deploymentLink: body.deploymentLink });
    }
    if (body.bio && body.bio.length > 0) {
        updateData = Object.assign(Object.assign({}, updateData), { bio: body.bio });
    }
    if (body.firstName && body.firstName.length > 0) {
        updateData = Object.assign(Object.assign({}, updateData), { firstName: body.firstName });
    }
    if (body.role && body.role.length > 0) {
        updateData = Object.assign(Object.assign({}, updateData), { role: body.role });
    }
    if (body.kycStatus && body.kycStatus.length > 0) {
        if (body.kycStatus == "REJECTED") {
            updateData = Object.assign(Object.assign({}, updateData), { kycStatus: body.kycStatus, selling: "0" });
        }
        else if (body.kycStatus == "ACCEPTED") {
            updateData = Object.assign(Object.assign({}, updateData), { kycStatus: body.kycStatus, role: "MERCHANT" });
        }
        else {
            updateData = Object.assign(Object.assign({}, updateData), { kycStatus: body.kycStatus });
        }
    }
    if (body.mobileNumber && body.mobileNumber.length > 0) {
        const regex = new RegExp("^[+\\(\\)\\[\\]]*([0-9][ +-pw\\(\\)\\[\\]]*){6,45}$", "");
        if (!body.mobileNumber.match(regex)) {
            const data = {
                error: true,
                message: "Invalid Mobile Number (Unsupported Character)",
            };
            return data;
        }
        if (body.mobileNumber.length < 10) {
            const data = {
                error: true,
                message: "Invalid Mobile Number (Must be greater than 10 characters)",
            };
            return data;
        }
        updateData = Object.assign(Object.assign({}, updateData), { mobileNumber: body.mobileNumber });
    }
    if (body.lastName && body.lastName.length > 0) {
        updateData = Object.assign(Object.assign({}, updateData), { lastName: body.lastName });
    }
    yield user_1.default.findOneAndUpdate({ _id }, { $set: updateData });
    const data = {
        error: false,
        message: "Profile Updated Successfully",
    };
    return data;
});
exports.editProfile = editProfile;
const connectWallet = (_id, body) => __awaiter(void 0, void 0, void 0, function* () {
    var _c, _d;
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const depositExt = yield deposit_1.default.find({ tx: body.tx });
    if (depositExt && depositExt.length > 0) {
        const data = {
            error: true,
            message: "Already Recorded",
        };
        return data;
    }
    const usdtExt = yield usdt_1.default.find({ tx: body.tx });
    if (usdtExt && usdtExt.length > 0) {
        const data = {
            error: true,
            message: "Already Recorded",
        };
        return data;
    }
    const save = new usdt_1.default({ tx: body.tx });
    yield save.save();
    const txRes = yield axios_1.default.post(`${tron_rpc_1.constants.TRON_PROVIDER}wallet/gettransactionbyid`, { value: body.tx });
    if (!(txRes === null || txRes === void 0 ? void 0 : txRes.data) && ((_d = (_c = txRes === null || txRes === void 0 ? void 0 : txRes.data) === null || _c === void 0 ? void 0 : _c.ret[0]) === null || _d === void 0 ? void 0 : _d.contractRet) != "SUCCESS") {
        const data = {
            error: true,
            message: "Fake TX",
        };
        return data;
    }
    const userExist = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    // const raater = await user.findOne({ uid: "admin" });
    // body.rate = raater?.rate ? raater?.rate : 290;
    // const value = Number(body.amount) * body.rate;
    // body.value = value;
    yield usdt_1.default.findOneAndUpdate({ tx: body.tx }, { $set: body });
    yield user_1.default.findOneAndUpdate({ _id }, {
        $set: {
            balanceUSDT: Number(userExist[0].balanceUSDT) + Number(body.amount),
        },
    });
    (0, auth_repo_1.depositEmail)(userExist[0].uid, userExist[0].username, body.amount);
    const data = {
        error: false,
        message: "Profile Updated Successfully",
        data: body.amount,
    };
    return data;
});
exports.connectWallet = connectWallet;
const convert = (_id, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> editProfile()`);
    const userExist = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    const raater = yield user_2.default.findOne({ uid: "admin" });
    body.rate = (raater === null || raater === void 0 ? void 0 : raater.rate) ? raater === null || raater === void 0 ? void 0 : raater.rate : 290;
    const value = Number(body.amount) * body.rate;
    body.value = value;
    const dep = new deposit_1.default(body);
    yield dep.save();
    yield user_1.default.findOneAndUpdate({ _id }, {
        $set: {
            balanceUSDT: Number(userExist[0].balanceUSDT) - Number(body.amount),
            balance: Number(userExist[0].balance) + Number(value),
        },
    });
    //depositEmail(userExist[0].uid, userExist[0].username, body.amount);
    const data = {
        error: false,
        message: "Profile Updated Successfully",
        data: body.amount,
    };
    return data;
});
exports.convert = convert;
const getUserProfile = (q) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> userAccount()`);
    console.log(q);
    let userData;
    if (q.W == "1") {
        userData = yield withdraw_1.default.find({
            orderId: q.orderId,
        });
    }
    else {
        userData = yield order_1.default.find({
            orderId: q.orderId,
        });
    }
    if (userData && userData.length > 0) {
        const userJson = {
            reqUid: userData[0].reqUid,
            orderId: userData[0].orderId,
            creatorUid: userData[0].creatorUid,
            address: userData[0].address,
            amount: userData[0].amount,
            collectionChannel: userData[0].collectionChannel,
            metaData: userData[0].metaData,
            appeal: userData[0].appeal,
            endTime: userData[0].endTime,
            startTime: userData[0].startTime,
            createdAt: userData[0].createdAt,
            type: userData[0].type,
            creatorUsername: userData[0].creatorUsername,
            reqUsername: userData[0].reqUsername,
            status: userData[0].status,
        };
        const data = {
            error: false,
            message: "Order Data fetched successfully",
            data: userJson,
        };
        return data;
    }
    const data = {
        error: true,
        message: "Order not found",
    };
    return data;
});
exports.getUserProfile = getUserProfile;
const uploadV = (_id, file, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const userExist = yield order_1.default.find({
        orderId: body.orderId,
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    let uploadData = {};
    uploadData = yield (0, exports.uploadVV)(body.orderId, file);
    const data = {
        error: false,
        message: "Profile Image Updated Successfully",
        data: uploadData,
    };
    return data;
});
exports.uploadV = uploadV;
const uploadWW = (_id, file, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const userExist = yield withdraw_1.default.find({
        orderId: body.orderId,
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    let uploadData = {};
    uploadData = yield (0, exports.uploadW)(body.orderId, file);
    const data = {
        error: false,
        message: "Profile Image Updated Successfully",
        data: uploadData,
    };
    return data;
});
exports.uploadWW = uploadWW;
const uploadApp = (file, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const userExist = yield order_1.default.find({
        orderId: body.orderId,
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "Order not found",
        };
        return data;
    }
    let uploadData = {};
    uploadData = yield (0, exports.uploadAppeal)(body, file);
    const data = {
        error: false,
        message: "Profile Image Updated Successfully",
        data: uploadData,
    };
    console.log(data);
    return data;
});
exports.uploadApp = uploadApp;
const uploadProfile = (_id, file, body) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadProfile()`);
    const userExist = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    let uploadData = {};
    uploadData = yield (0, exports.uploadProfilePromise)(_id, file);
    const data = {
        error: false,
        message: "Profile Image Updated Successfully",
        data: uploadData,
    };
    return data;
});
exports.uploadProfile = uploadProfile;
const uploadVV = (_id, file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    return new Promise((resolve, reject) => {
        const res = cloudinary.uploader.upload(file.path);
        res
            .then((data) => __awaiter(void 0, void 0, void 0, function* () {
            console.log(data.secure_url);
            updateData = Object.assign(Object.assign({}, updateData), { metaData: { image: data.secure_url } });
            yield order_1.default.findOneAndUpdate({ orderId: _id }, { $set: updateData });
            fs_1.default.unlink(file.path, () => {
                console.log("Success successfully Deleted");
            });
            resolve(updateData);
        }))
            .catch((err) => {
            console.log(err);
            fs_1.default.unlink(file.path, () => {
                console.log("end successfully Deleted");
            });
            reject(err);
        });
    });
});
exports.uploadVV = uploadVV;
const uploadW = (_id, file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    return new Promise((resolve, reject) => {
        const res = cloudinary.uploader.upload(file.path);
        res
            .then((data) => __awaiter(void 0, void 0, void 0, function* () {
            console.log(data.secure_url);
            updateData = Object.assign(Object.assign({}, updateData), { metaData: { image: data.secure_url }, status: "PAYED" });
            const a = yield withdraw_1.default.findOneAndUpdate({ orderId: _id }, { $set: updateData });
            const userData = yield user_1.default.findOne({ uid: a.reqUid });
            const u = yield user_1.default.findOneAndUpdate({ _id: userData._id }, {
                $set: {
                    balInWithdrawUSDT: Number(userData.balInWithdrawUSDT) - Number(a.amount),
                },
            });
            fs_1.default.unlink(file.path, () => {
                console.log("Success successfully Deleted");
            });
            resolve(updateData);
        }))
            .catch((err) => {
            console.log(err);
            fs_1.default.unlink(file.path, () => {
                console.log("end successfully Deleted");
            });
            reject(err);
        });
    });
});
exports.uploadW = uploadW;
const uploadAppeal = (body, file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload(file.path)
            .then((data) => __awaiter(void 0, void 0, void 0, function* () {
            console.log(data.secure_url);
            updateData = Object.assign(Object.assign({}, updateData), { status: "APPEALED", appeal: {
                    image: data.secure_url,
                    reason: body.reason,
                } });
            yield order_1.default.findOneAndUpdate({ orderId: body.orderId }, { $set: updateData });
            console.log("Here");
            fs_1.default.unlink(file.path, () => {
                console.log("Success successfully Deleted");
            });
            resolve(updateData);
        }))
            .catch((err) => {
            console.log(err);
            fs_1.default.unlink(file.path, () => {
                console.log("end successfully Deleted");
            });
            reject(err);
        });
    });
});
exports.uploadAppeal = uploadAppeal;
const uploadProfilePromise = (_id, file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    return new Promise((resolve, reject) => {
        const res = cloudinary.uploader.upload(file.path);
        res
            .then((data) => __awaiter(void 0, void 0, void 0, function* () {
            console.log(data.secure_url);
            updateData = Object.assign(Object.assign({}, updateData), { avatar: data.secure_url });
            yield user_1.default.findOneAndUpdate({ _id }, { $set: updateData });
            fs_1.default.unlink(file.path, () => {
                console.log("Success successfully Deleted");
            });
            resolve(updateData);
        }))
            .catch((err) => {
            console.log(err);
            fs_1.default.unlink(file.path, () => {
                console.log("end successfully Deleted");
            });
            reject(err);
        });
    });
});
exports.uploadProfilePromise = uploadProfilePromise;
const uploadCoverImage = (_id, file) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> uploadCoverImage()`);
    const userExist = yield user_1.default.find({
        _id,
        status: "ACTIVE",
    });
    if (!userExist || userExist.length <= 0) {
        const data = {
            error: true,
            message: "User not found",
        };
        return data;
    }
    const uploadData = yield (0, exports.uploadCoverPromise)(_id, file);
    const data = {
        error: false,
        message: "Cover Image Updated Successfully",
        data: uploadData,
    };
    return data;
});
exports.uploadCoverImage = uploadCoverImage;
const uploadCoverPromise = (_id, file) => __awaiter(void 0, void 0, void 0, function* () {
    let updateData = {};
    return new Promise((resolve, reject) => {
        const res = cloudinary.uploader.upload(file.path);
        res
            .then((data) => __awaiter(void 0, void 0, void 0, function* () {
            console.log(data.secure_url);
            updateData = Object.assign(Object.assign({}, updateData), { coverImage: data.secure_url });
            yield user_1.default.findOneAndUpdate({ _id }, { $set: updateData });
            fs_1.default.unlink(file.path, () => {
                console.log("Success successfully Deleted");
            });
            resolve(updateData);
        }))
            .catch((err) => {
            console.log(err);
            fs_1.default.unlink(file.path, () => {
                console.log("end successfully Deleted");
            });
            reject(err);
        });
    });
});
exports.uploadCoverPromise = uploadCoverPromise;
const getTrendingUsers = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.logger.log(logger_1.level.info, `>> getTrendingUsers()`);
    let pipeline = accountService.sellersListPipeline(options, false);
    let userList = yield user_1.default.aggregate(pipeline);
    if (userList && userList.length > 0) {
        userList = userList.filter(function (val) {
            return val.commission != null && val.commission > 0;
        });
        let countPipeline = accountService.sellersListPipeline(options, true);
        let count = 0;
        const totalCount = yield user_1.default.aggregate(countPipeline);
        count = totalCount[0].total;
        const data = {
            error: false,
            message: "All Top Creator Fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: userList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: userList,
            },
        };
        return data;
    }
    const data = {
        error: false,
        message: "All Top Creator Fetched successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
                ? Math.round(0 / Number(query.limit)) + 1
                : Math.round(0 / Number(query.limit)),
            currentItemCount: userList.length,
            lastPage: 0 / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
exports.getTrendingUsers = getTrendingUsers;
const getAllUsers = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _e;
    logger_1.logger.log(logger_1.level.info, `>> getAllUsers()`);
    let pipeline = accountService.allUserListPipeline(options, query, false);
    let userList = yield user_1.default.aggregate(pipeline);
    if (userList && userList.length > 0) {
        let countPipeline = accountService.allUserListPipeline({}, query, true);
        let count = 0;
        const totalCount = yield user_1.default.aggregate(countPipeline);
        console.log(totalCount);
        count = (_e = totalCount[0]) === null || _e === void 0 ? void 0 : _e.total;
        const data = {
            error: false,
            message: "All Users Fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: userList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: userList,
            },
        };
        return data;
    }
    const data = {
        error: false,
        message: "All Users Fetched successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
                ? Math.round(0 / Number(query.limit)) + 1
                : Math.round(0 / Number(query.limit)),
            currentItemCount: userList.length,
            lastPage: 0 / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
exports.getAllUsers = getAllUsers;
const getAllUsersEmail = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _f;
    logger_1.logger.log(logger_1.level.info, `>> getAllUsers()`);
    let pipeline = accountService.allUserListPipelineEmail(options, query, false);
    let userList = yield user_1.default.aggregate(pipeline);
    if (userList && userList.length > 0) {
        userList = userList.map((user) => {
            user.email = (0, utility_1.decryptText)(user.email);
            return user;
        });
        let countPipeline = accountService.allUserListPipelineEmail({}, query, true);
        let count = 0;
        const totalCount = yield user_1.default.aggregate(countPipeline);
        console.log(totalCount);
        count = (_f = totalCount[0]) === null || _f === void 0 ? void 0 : _f.total;
        const data = {
            error: false,
            message: "All Users Fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: userList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: userList,
            },
        };
        return data;
    }
    const data = {
        error: false,
        message: "All Users Fetched successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
                ? Math.round(0 / Number(query.limit)) + 1
                : Math.round(0 / Number(query.limit)),
            currentItemCount: userList.length,
            lastPage: 0 / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
exports.getAllUsersEmail = getAllUsersEmail;
const getAllDeposits = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _g;
    logger_1.logger.log(logger_1.level.info, `>> getAllUsers()`);
    let pipeline = accountService.allUserDepsPipeline(options, query, false);
    let userList = yield usdt_2.default.aggregate(pipeline);
    if (userList && userList.length > 0) {
        let countPipeline = accountService.allUserDepsPipeline({}, query, true);
        let count = 0;
        const totalCount = yield usdt_2.default.aggregate(countPipeline);
        console.log(totalCount);
        count = (_g = totalCount[0]) === null || _g === void 0 ? void 0 : _g.total;
        const data = {
            error: false,
            message: "All Users Fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: userList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: userList,
            },
        };
        return data;
    }
    const data = {
        error: false,
        message: "All Users Fetched successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
                ? Math.round(0 / Number(query.limit)) + 1
                : Math.round(0 / Number(query.limit)),
            currentItemCount: userList.length,
            lastPage: 0 / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
exports.getAllDeposits = getAllDeposits;
const getAllWiths = (query, options) => __awaiter(void 0, void 0, void 0, function* () {
    var _h;
    logger_1.logger.log(logger_1.level.info, `>> getAllUsers()`);
    let pipeline = accountService.allUserWitsPipeline(options, query, false);
    let userList = yield withdraw_1.default.aggregate(pipeline);
    if (userList && userList.length > 0) {
        let countPipeline = accountService.allUserWitsPipeline({}, query, true);
        let count = 0;
        const totalCount = yield withdraw_1.default.aggregate(countPipeline);
        console.log(totalCount);
        count = (_h = totalCount[0]) === null || _h === void 0 ? void 0 : _h.total;
        const data = {
            error: false,
            message: "All Users Fetched successfully",
            data: {
                totalItems: count,
                count: count,
                currentPage: Number(query.page),
                itemPerPage: Number(query.limit),
                totalPages: Math.round(count / Number(query.limit)) < count / Number(query.limit)
                    ? Math.round(count / Number(query.limit)) + 1
                    : Math.round(count / Number(query.limit)),
                currentItemCount: userList.length,
                lastPage: count / Number(query.limit) <= Number(query.page),
                data: userList,
            },
        };
        return data;
    }
    const data = {
        error: false,
        message: "All Users Fetched successfully",
        data: {
            totalItems: 0,
            count: 0,
            currentPage: Number(query.page),
            itemPerPage: Number(query.limit),
            totalPages: Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
                ? Math.round(0 / Number(query.limit)) + 1
                : Math.round(0 / Number(query.limit)),
            currentItemCount: userList.length,
            lastPage: 0 / Number(query.limit) <= Number(query.page),
            data: [],
        },
    };
    return data;
});
exports.getAllWiths = getAllWiths;
const getStatistics = () => __awaiter(void 0, void 0, void 0, function* () {
    var _j, _k;
    logger_1.logger.log(logger_1.level.debug, `>> getStatistics()`);
    let stats = {};
    const totalMints = yield nft_1.default.find({ status: "ACTIVE" }).count();
    stats = Object.assign(Object.assign({}, stats), { totalNftMinted: totalMints });
    const totalSold = yield nftOwnersHistory_1.default.find().count();
    stats = Object.assign(Object.assign({}, stats), { totalNftSold: totalSold });
    const totalSellers = yield nftOwnersHistory_1.default
        .aggregate([
        {
            $group: {
                _id: "$sellerUserId",
                orig_id: { $first: "$_id" },
                count: { $sum: 1 },
            },
        },
        {
            $count: "totalSellers",
        },
    ])
        .exec();
    stats = Object.assign(Object.assign({}, stats), { totalSeller: ((_j = totalSellers[0]) === null || _j === void 0 ? void 0 : _j.totalSellers)
            ? (_k = totalSellers[0]) === null || _k === void 0 ? void 0 : _k.totalSellers
            : 0 });
    const data = {
        error: false,
        message: "Marketplace Statistics fetched Successfully",
        data: stats,
    };
    return data;
});
exports.getStatistics = getStatistics;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWNjb3VudC5yZXBvLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsicmVwb3NpdG9yeS9hY2NvdW50L2FjY291bnQucmVwby50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLDRDQUFvQjtBQUNwQiwrQkFBK0I7QUFDL0IsZ0RBQW9EO0FBQ3BELGtEQUEwQjtBQUMxQiw0REFBeUM7QUFDekMsMERBQXVDO0FBQ3ZDLGlEQUE0RDtBQUM1RCxvRkFBZ0Q7QUFDaEQsd0RBQXFDO0FBQ3JDLG9FQUFpRDtBQUNqRCxrRUFBK0M7QUFDL0MsNERBQXlDO0FBQ3pDLGlEQUFrRDtBQUNsRCwyQ0FBZ0Q7QUFJaEQsOEVBQWdFO0FBQ2hFLE1BQU0sVUFBVSxHQUFHLE9BQU8sQ0FBQyxZQUFZLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFDNUMsZ0JBQWdCO0FBQ2hCLFVBQVUsQ0FBQyxNQUFNLENBQUM7SUFDaEIsVUFBVSxFQUFFLFdBQVc7SUFDdkIsT0FBTyxFQUFFLGlCQUFpQjtJQUMxQixVQUFVLEVBQUUsNkJBQTZCO0NBQzFDLENBQUMsQ0FBQztBQUVILHNEQUE0RDtBQUM1RCx3REFBZ0M7QUFDaEMsbUNBQXdDO0FBQ3hDLDhEQUFzQztBQUN0QyxzRUFBOEM7QUFDOUMsNERBQW9DO0FBQ3BDLG9EQUE0QjtBQUU1Qiw0REFBb0M7QUFDcEMsTUFBTSxNQUFNLEdBQUcsSUFBQSx1QkFBYyxFQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsYUFBYSxFQUFFLENBQUMsQ0FBQyxDQUFDO0FBRTVELFNBQVMsTUFBTSxDQUFDLFNBQVMsRUFBRSxJQUFJLEVBQUUsSUFBSTtJQUNuQywwQ0FBMEM7SUFDMUMsTUFBTSxHQUFHLEdBQUcsSUFBSSxjQUFPLENBQUMsSUFBSSxFQUFFOztZQUM1QixXQUFXLENBQUMsU0FBUyxDQUFDLENBQUM7UUFDekIsQ0FBQztLQUFBLENBQUMsQ0FBQztJQUNILEdBQUcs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