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
    console.log(body);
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