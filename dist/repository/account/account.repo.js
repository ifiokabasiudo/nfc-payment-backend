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
exports.getStatistics = exports.getAllWiths = exports.getAllDeposits = exports.getAllUsersEmail = exports.getAllUsers = exports.getTrendingUsers = exports.uploadCoverPromise = exports.uploadCoverImage = exports.uploadProfilePromise = exports.uploadAppeal = exports.uploadW = exports.uploadVV = exports.uploadProfile = exports.uploadApp = exports.uploadWW = exports.uploadV = exports.getUserProfile = exports.convert = exports.connectWallet = exports.editProfile = exports.editRecharge = exports.checkUsername = exports.wa = exports.userAccount = exports.withdraw = exports.recharge = exports.bal = exports.tx = void 0;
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
    console.log(body);
    if (body === null || body === void 0 ? void 0 : body.tx) {
        const record = body.tx;
        record.map((data) => __awaiter(void 0, void 0, void 0, function* () {
            const res = yield processTx(data);
            console.log(res);
        }));
        const data = {
            error: false,
            message: "Successful",
        };
        return data;
    }
    else {
        const res = yield processTx(body);
        return res;
    }
});
exports.tx = tx;
const bal = ({ id }) => __awaiter(void 0, void 0, void 0, function* () {
    const userData = yield user_1.default.find({
        uid: id,
    });
    if (userData && userData.length > 0) {
        const data = {
            error: false,
            message: "Successful",
            data: userData[0].balance,
        };
        return data;
    }
    else {
        const data = {
            error: true,
            message: "Card Number Not Found",
        };
        return data;
    }
});
exports.bal = bal;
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