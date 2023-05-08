import fs from "fs";
import { CronJob } from "cron";
import { level, logger } from "../../config/logger";
import axios from "axios";
import userModel from "../../model/user";
import nftModel from "../../model/nft";
import { depositEmail, withEmail } from "../auth/auth.repo";
import sold from "../../model/nftOwnersHistory";
import collectionModel from "../../model/collection";
import withdrawModel from "../../model/withdraw";
import depositModel from "../../model/deposit";
import usdtModel from "../../model/usdt";
import { decryptText } from "../../utils/utility";
import { getMyCollection } from "../cc/cc.repo";
import { getMyCollection1 } from "../collection/collection.repo";
//import ccModel from "../../model/cc";
import { Storage } from "@google-cloud/storage";
import * as accountService from "../../service/account.service";
const cloudinary = require("cloudinary").v2;
// Configuration
cloudinary.config({
  cloud_name: "smart-con",
  api_key: "919874887949427",
  api_secret: "FlI46UgypEiIfbNK8a2bwa-Ype8",
});

import { constants as TRON } from "../../constant/tron-rpc";
import cc from "../../model/cc";
import { customAlphabet } from "nanoid";
import order from "../../model/order";
import comission from "../../model/comission";
import user from "../../model/user";
import moment from "moment";
import deposit from "../../model/deposit";
import usdt from "../../model/usdt";
const nanoid = customAlphabet(process.env.CUSTOM_NUMBER, 6);

function runJob(newOrders, body, date) {
  // or                     formatDateMoment
  const job = new CronJob(date, async function () {
    doSomething(newOrders);
  });
  job.start();

  async function doSomething(order1) {
    const newOrder = order1;
    const o = await order.findOne({ orderId: newOrder.orderId });
    if (!o?.metaData?.image && o?.status == "ACTIVE") {
      // my code
      console.log("The answer to life, the universe, and everything!");
      const orderCreator = await userModel.findOne({
        uid: newOrder.creatorUid,
      });
      const newCreatorBalance =
        Number(orderCreator.balance) + Number(newOrder.amount);
      const newInTx = Number(orderCreator.balInSale) - Number(newOrder.amount);
      if (newInTx < 0) {
        job.stop();
        return;
      } else {
        await userModel.findOneAndUpdate(
          { uid: newOrder.creatorUid },
          { balInSale: newInTx, balance: newCreatorBalance }
        );
        await order.findOneAndUpdate(
          { orderId: newOrder.orderId },
          { $set: { status: "CANCELLED" } }
        );
      }
    }
    // stop task or job
    job.stop();
  }
}

//{"TransactionType":"make","Amount":"2300","UID":"43A68A93","cardNumber":"1234567890","walletBalance":"10"}

export const tx = async (body: any) => {
  logger.log(level.info, `>> userAccount()`);

  const userData = await userModel.find({
    securityPassword: body.pin,
    uid: body.cardNumber,
    status: "ACTIVE",
    role: "USER",
    kycStatus: "ACCEPTED",
  });
  const merchantData = await userModel.find({
    uid: body.cardNumber,
    status: "ACTIVE",
    role: "MERCHANT",
    kycStatus: "ACCEPTED",
  });

  if (
    userData &&
    userData.length > 0 &&
    merchantData &&
    merchantData.length > 0
  ) {
    let newUserBalance;
    let newMerchantBalance;

    if (body.transactionType == "make") {
      newUserBalance = Number(userData[0].balance) - Number(body.amount);
      newMerchantBalance =
        Number(merchantData[0].balance) + Number(body.amount);
    } else if (body.transactionType == "receive") {
      newUserBalance = Number(userData[0].balance) + Number(body.amount);
      newMerchantBalance =
        Number(merchantData[0].balance) - Number(body.amount);
    } else {
      const data = {
        error: true,
        message: "Invalid Operation",
      };
      return data;
    }

    await editProfile(userData[0]._id, {
      balance: newUserBalance,
    });
    await editProfile(merchantData[0]._id, {
      balance: newMerchantBalance,
    });
    // Transaction Recording
    const data = {
      error: false,
      message: "Successful",
      data: {
        userNewBalance: newUserBalance,
        deviceNewBalance: newMerchantBalance,
      },
    };
    return data;
  } else {
    const data = {
      error: true,
      message: "Invalid Credentials",
    };
    return data;
  }
};

export const recharge = async (_id: any, body: any, type: any) => {
  logger.log(level.info, `>> userAccount()`);
  if (type == "WITHDRAW") {
    const sender = await userModel.find({ _id });
    const channel = await cc.find({ _id: sender[0].selectedChannel });

    const newBalance = Number(sender[0].balance);
    const newInSale = Number(sender[0].balInWithdrawal) + Number(body.amount);
    console.log(newBalance);
    await editProfile(sender[0]._id, {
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

    const newOrder = new order(orderJson);
    await newOrder.save();

    const data = {
      error: false,
      message: "User Data fetched successfully",
      data: newOrder.orderId,
    };
    return data;
  }
  const userData = await userModel.find({
    //_!id
    _id: { $ne: _id },
    selling: "1",
    status: "ACTIVE",
    kycStatus: "ACCEPTED",
  });

  if (userData && userData.length > 0 && type != "WITHDRAW") {
    const valid = [];
    userData.forEach((element) => {
      if (
        Number(element.balance) >= body.amount &&
        !(Number(element.balInSale) < 0)
      ) {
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

    const sender = await userModel.find({ _id });
    const channel = await cc.find({ _id: selected.selectedChannel });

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
    const newInSale = Number(selected?.balInSale) + Number(body.amount);
    console.log(newBalance);
    await editProfile(selected._id, {
      balance: newBalance,
      balInSale: newInSale,
    });

    const orderNumber = nanoid(15);
    const orderJson = {
      creatorId: selected._id,
      creatorUid: selected.uid,
      creatorUsername: selected.username,
      endTime: moment(new Date()).add(30, "m").toDate(),
      startTime: new Date(),
      reqUid: sender[0].uid,
      reqUsername: sender[0].username,
      reqId: sender[0]._id,
      orderId: "S" + orderNumber,
      type: "RECHARGE",
      collectionChannel: channel && channel.length > 0 ? channel[0] : null,
      amount: body.amount,
    };

    const newOrder = new order(orderJson);
    await newOrder.save();
    //    todayMoment
    runJob(newOrder, body, newOrder.endTime);

    const data = {
      error: false,
      message: "User Data fetched successfully",
      data: newOrder.orderId,
    };
    return data;
  } else {
    const data = {
      error: true,
      message: "No matching order found",
    };
    return data;
  }
};

export const withdraw = async (_id: any, body: any, type: any) => {
  logger.log(level.info, `>> userAccount()`);
  const sender = await userModel.find({ _id });

  const newBalance = Number(sender[0].balanceUSDT) - Number(body.amount);
  const newInSale = Number(sender[0].balInWithdrawUSDT) + Number(body.amount);
  console.log(newBalance);
  await editProfile(sender[0]._id, {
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

  const newOrder = new withdrawModel(orderJson);
  await newOrder.save();
  withEmail(sender[0].uid, sender[0].username, body.amount);
  const data = {
    error: false,
    message: "User Data fetched successfully",
    data: newOrder.orderId,
  };
  return data;
};

export const userAccount = async (_id: any, contract_address: any) => {
  logger.log(level.info, `>> userAccount()`);
  const userData = await userModel.find({
    _id,
    status: "ACTIVE",
  });

  if (userData && userData.length > 0) {
    const channels: any = await getMyCollection(userData[0]._id, {}, {}, null);

    const depositss = await depositModel.find({ to: userData[0].address });
    const deposits = depositss.reverse();

    const comss = await comission.find({ toUid: userData[0].uid });
    const coms = comss.reverse();

    console.log(contract_address);

    //await axios.get(`https://api.trongrid.io/v1/accounts/${userData[0].address}/transactions/trc20?limit=20&contract_address=${contract_address}&only_confirmed=true`)

    const userJson = {
      userId: userData[0]._id,
      uid: userData[0].uid,
      email: userData[0].email,
      channels: channels?.data?.data,
      deposits,
      coms,
      firstName: userData[0].firstName,
      lastName: userData[0].lastName,
      username: userData[0].username,
      selling: userData[0].selling,
      securityPassword: userData[0].securityPassword,
      role: userData[0].role,
      balInWithdrawUSDT: userData[0].balInWithdrawUSDT,
      balance: userData[0].balance,
      selectedChannel: userData[0].selectedChannel,
      kycStatus: userData[0].kycStatus,
      createdAt: userData[0].createdAt,
      updatedAt: userData[0].updatedAt,
      address: userData[0].address,
      commission: userData[0].commission,
      mining: userData[0].mining,
      mStartTime: userData[0].mStartTime,
      withdrawable: userData[0].withdrawable,
      balanceUSDT: userData[0].balanceUSDT,
      rewardUSDT: userData[0].rewardUSDT,
      balInSale: userData[0].balInSale,
      balInWithdrawal: userData[0].balInWithdrawal,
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
};

export const wa = async () => {
  logger.log(level.info, `>> userAccount()`);
  const userData = await userModel.find({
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
};

export const checkUsername = async (username: string) => {
  logger.log(level.info, `>> checkUsername()`);

  //checking username exists
  const existUsername = await userModel.findOne({
    username: username.toLocaleLowerCase(),
  });
  if (existUsername) {
    const data = {
      error: false,
      body: { available: false },
      message: "Username is not Available",
    };
    return data;
  } else {
    const data = {
      error: false,
      body: { available: true },
      message: "Username is Available",
    };
    return data;
  }
};
function runJob1(body, date, uid) {
  // or                     formatDateMoment
  const job = new CronJob(date, async function () {
    doSomething();
  });
  job.start();

  async function doSomething() {
    const o = await order.findOne({ orderId: body.orderId });
    if (!o?.metaData?.image && o?.status != "OPEN" && uid == o?.reqUid) {
      // my code
      console.log("The answer to life, the universe, and everything!");
      await order.findOneAndUpdate(
        { orderId: body.orderId },
        {
          $set: {
            status: "OPEN",
            reqUid: null,
            reqUsername: null,
            reqId: null,
          },
        }
      );
    }
    // stop task or job
    job.stop();
  }
}
export const editRecharge = async (_id: string, role: string, body: any) => {
  logger.log(level.info, `>> editProfile()`);

  let updateData = {};

  if (body.status) {
    let userExist;

    if (role == "SUPERADMIN") {
      userExist = await order.find({
        orderId: body.orderId,
      });
      if (body?.status == "CANCELLED") {
        const orderCreator = await userModel.findOne({
          uid: userExist[0].creatorUid,
        });
        const newCreatorBalance =
          Number(orderCreator.balance) + Number(userExist[0].amount);
        if (userExist[0].type == "RECHARGE") {
          const newInTx =
            Number(orderCreator.balInSale) - Number(userExist[0].amount);
          await userModel.findOneAndUpdate(
            { uid: userExist[0].creatorUid },
            { balInSale: newInTx, balance: newCreatorBalance }
          );
        } else {
          const newInTx =
            Number(orderCreator.balInWithdrawal) - Number(userExist[0].amount);
          await userModel.findOneAndUpdate(
            { uid: userExist[0].creatorUid },
            { balInWithdrawal: newInTx }
          );
        }
        await order.findOneAndUpdate(
          { orderId: body.orderId },
          { $set: { status: "CANCELLED" } }
        );

        const data = {
          error: false,
          message: "Order Updated Successfully",
        };
        return data;
      }
    } else {
      userExist = await order.find({
        orderId: body.orderId,
        creatorId: _id,
      });
    }

    if (
      (userExist[0]?.status == "ACTIVE" && body.status == "SUCCESS") ||
      (userExist[0]?.status == "APPEALED" &&
        body.status == "SUCCESS" &&
        role == "SUPERADMIN")
    ) {
      // get amount and add to creatorUserID
      // subtract amount from req.in transaction
      const orderCreator = await userModel.findOne({
        uid: userExist[0].creatorUid,
      });
      const orderReqtee = await userModel.findOne({ uid: userExist[0].reqUid });

      let creatorNewBal;
      let ordereeNewBal;

      let creatorInBal: any;

      if (userExist[0].type == "RECHARGE") {
        creatorNewBal =
          Number(orderCreator.balance) +
          (Number(userExist[0].amount) * 2) / 100;
        ordereeNewBal =
          Number(orderReqtee.balance) + Number(userExist[0].amount);
        creatorInBal =
          Number(orderCreator.balInSale) - Number(userExist[0].amount);
      } else {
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

        const com = new comission({
          toUid: userExist[0].creatorUid,
          amount: (Number(userExist[0].amount) * 2) / 100,
          orderId: body.orderId,
        });
        await com.save();
      } else {
        commission = orderReqtee.commission
          ? Number(orderReqtee.commission) +
            (Number(userExist[0].amount) * 2) / 100
          : (Number(userExist[0].amount) * 2) / 100;

        const com = new comission({
          toUid: userExist[0].reqUid,
          amount: (Number(userExist[0].amount) * 2) / 100,
          orderId: body.orderId,
        });
        await com.save();
      }

      if (userExist[0].type == "RECHARGE") {
        await userModel.findOneAndUpdate(
          { uid: userExist[0].creatorUid },
          { balInSale: creatorInBal, balance: creatorNewBal, commission }
        );
        await userModel.findOneAndUpdate(
          { uid: userExist[0].reqUid },
          { balance: ordereeNewBal }
        );
      } else {
        await userModel.findOneAndUpdate(
          { uid: userExist[0].creatorUid },
          { balInWithdrawal: creatorInBal, balance: creatorNewBal }
        );
        await userModel.findOneAndUpdate(
          { uid: userExist[0].reqUid },
          { balance: ordereeNewBal, commission }
        );
      }

      updateData = { ...updateData, status: body.status };
    } else if (
      (!userExist || userExist.length <= 0) &&
      body.status == "ACTIVE"
    ) {
      const sender = await userModel.find({
        _id,
      });
      const endTime = moment(new Date()).add(30, "m").toDate();
      updateData = {
        ...updateData,
        endTime,
        startTime: new Date(),
        reqUid: sender[0].uid,
        reqUsername: sender[0].username,
        reqId: sender[0]._id,
        status: body.status,
      };
      runJob1(body, endTime, sender[0].uid);
    } else if (!userExist || userExist.length <= 0) {
      const data = {
        error: true,
        message: "Order not found",
      };
      return data;
    }
  }

  if (body.metaData) {
    updateData = {
      ...updateData,
      metaData: body.metaData,
    };
  }

  await order.findOneAndUpdate({ orderId: body.orderId }, { $set: updateData });

  const data = {
    error: false,
    message: "Profile Updated Successfully",
  };
  return data;
};

function runWithJob(startDate, date, id) {
  // or                     formatDateMoment
  const job = new CronJob(date, async function () {
    doSomething();
  });
  job.start();

  async function doSomething() {
    const o = await userModel.findOne({ _id: id });
    if (startDate.toString() == o.mStartTime.toString() && o.mining == "1") {
      // my code
      console.log("The answer to life, the universe, and everything!");
      await userModel.findOneAndUpdate(
        { _id: id },
        {
          $set: {
            withdrawable: "1",
          },
        }
      );
    }
    // stop task or job
    job.stop();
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
  const job = new CronJob("1 * * * *", async function () {
    doSomething();
  });
  job.start();

  async function doSomething() {
    const o = await userModel.findOne({ _id: id });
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

      await userModel.findOneAndUpdate(
        { _id: id },
        {
          $set: {
            balanceUSDT: newBal,
            rewardUSDT: reward,
          },
        }
      );
    }
  }
}

export const editProfile = async (_id: any, body: any) => {
  logger.log(level.info, `>> editProfile()`);

  const userExist = await userModel.find({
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
    const usernameAvailable = await checkUsername(body.username);
    if (!usernameAvailable.body.available) {
      const data = {
        error: true,
        message: "Username is taken",
      };
      return data;
    }

    updateData = { ...updateData, username: body.username };
  }

  if (body.bio && body.bio.length > 500) {
    const data = {
      error: true,
      message: "Bio length must be less than 500 characters",
    };
    return data;
  }
  if (body.selling) {
    updateData = {
      ...updateData,
      selling: body.selling,
    };
  }

  if (body.mining) {
    if (body.mining == "1") {
      if (Number(userExist[0].balanceUSDT) > 49) {
        const startTime = new Date();
        const withdrawableTime = moment(startTime).add(1440, "m").toDate();
        updateData = {
          ...updateData,
          mStartTime: startTime,
        };
        runWithJob(startTime, withdrawableTime, _id);
        runMining(startTime, _id);
      } else {
        const data = {
          error: true,
          message: "Cant Start Mining with Zero Balance",
        };
        return data;
      }
    } else {
      // const perIncrease = 0.121/100*diff_hours(new Date(),userExist[0].mStartTime)
      // console.log("Difference "+diff_hours(new Date(),userExist[0].mStartTime));
      // const balUsdt = userExist[0].balanceUSDT
      // const reward = Number(balUsdt) * perIncrease
      // const newBal = Number(balUsdt) + reward
      // updateData = {
      //   ...updateData,
      //   mining: body.mining,
      //   balanceUSDT: newBal,
      //   rewardUSDT: reward,
      // };
    }
    updateData = {
      ...updateData,
      mining: body.mining,
    };
  }

  if (body.balInWithdrawal) {
    updateData = {
      ...updateData,
      balInWithdrawal: body.balInWithdrawal,
    };
  }

  if (body.balInWithdrawUSDT) {
    updateData = {
      ...updateData,
      balInWithdrawUSDT: body.balInWithdrawUSDT,
    };
  }

  if (body.balanceUSDT) {
    updateData = {
      ...updateData,
      balanceUSDT: body.balanceUSDT,
    };
  }

  if (body.selectedChannel) {
    updateData = {
      ...updateData,
      selectedChannel: body.selectedChannel,
    };
  }

  if (body.balInSale) {
    updateData = {
      ...updateData,
      balInSale: body.balInSale,
    };
  }

  if (body.balance) {
    updateData = {
      ...updateData,
      balance: body.balance,
    };
  }

  if (body.rate) {
    updateData = {
      ...updateData,
      rate: body.rate,
    };
  }

  if (body.deploymentLink) {
    updateData = {
      ...updateData,
      deploymentLink: body.deploymentLink,
    };
  }

  if (body.bio && body.bio.length > 0) {
    updateData = {
      ...updateData,
      bio: body.bio,
    };
  }

  if (body.firstName && body.firstName.length > 0) {
    updateData = {
      ...updateData,
      firstName: body.firstName,
    };
  }

  if (body.role && body.role.length > 0) {
    updateData = {
      ...updateData,
      role: body.role,
    };
  }

  if (body.kycStatus && body.kycStatus.length > 0) {
    if (body.kycStatus == "REJECTED") {
      updateData = {
        ...updateData,
        kycStatus: body.kycStatus,
        selling: "0",
      };
    } else {
      updateData = {
        ...updateData,
        kycStatus: body.kycStatus,
      };
    }
  }

  if (body.mobileNumber && body.mobileNumber.length > 0) {
    const regex = new RegExp(
      "^[+\\(\\)\\[\\]]*([0-9][ +-pw\\(\\)\\[\\]]*){6,45}$",
      ""
    );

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
    updateData = {
      ...updateData,
      mobileNumber: body.mobileNumber,
    };
  }

  if (body.lastName && body.lastName.length > 0) {
    updateData = {
      ...updateData,
      lastName: body.lastName,
    };
  }

  await userModel.findOneAndUpdate({ _id }, { $set: updateData });

  const data = {
    error: false,
    message: "Profile Updated Successfully",
  };
  return data;
};

export const connectWallet = async (_id: string, body: any) => {
  logger.log(level.info, `>> editProfile()`);
  const depositExt = await depositModel.find({ tx: body.tx });
  if (depositExt && depositExt.length > 0) {
    const data = {
      error: true,
      message: "Already Recorded",
    };
    return data;
  }

  const usdtExt = await usdtModel.find({ tx: body.tx });
  if (usdtExt && usdtExt.length > 0) {
    const data = {
      error: true,
      message: "Already Recorded",
    };
    return data;
  }

  const save = new usdtModel({ tx: body.tx });
  await save.save();

  const txRes = await axios.post(
    `${TRON.TRON_PROVIDER}wallet/gettransactionbyid`,
    { value: body.tx }
  );
  if (!txRes?.data && txRes?.data?.ret[0]?.contractRet != "SUCCESS") {
    const data = {
      error: true,
      message: "Fake TX",
    };
    return data;
  }

  const userExist = await userModel.find({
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

  await usdtModel.findOneAndUpdate({ tx: body.tx }, { $set: body });

  await userModel.findOneAndUpdate(
    { _id },
    {
      $set: {
        balanceUSDT: Number(userExist[0].balanceUSDT) + Number(body.amount),
      },
    }
  );

  depositEmail(userExist[0].uid, userExist[0].username, body.amount);
  const data = {
    error: false,
    message: "Profile Updated Successfully",
    data: body.amount,
  };
  return data;
};

export const convert = async (_id: string, body: any) => {
  logger.log(level.info, `>> editProfile()`);

  const userExist = await userModel.find({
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

  const raater = await user.findOne({ uid: "admin" });
  body.rate = raater?.rate ? raater?.rate : 290;
  const value = Number(body.amount) * body.rate;
  body.value = value;

  const dep = new depositModel(body);
  await dep.save();

  await userModel.findOneAndUpdate(
    { _id },
    {
      $set: {
        balanceUSDT: Number(userExist[0].balanceUSDT) - Number(body.amount),
        balance: Number(userExist[0].balance) + Number(value),
      },
    }
  );

  //depositEmail(userExist[0].uid, userExist[0].username, body.amount);
  const data = {
    error: false,
    message: "Profile Updated Successfully",
    data: body.amount,
  };
  return data;
};

export const getUserProfile = async (q: any) => {
  logger.log(level.info, `>> userAccount()`);
  console.log(q);
  let userData;
  if (q.W == "1") {
    userData = await withdrawModel.find({
      orderId: q.orderId,
    });
  } else {
    userData = await order.find({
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
};

export const uploadV = async (_id: string, file: any, body: any) => {
  logger.log(level.info, `>> uploadProfile()`);
  const userExist = await order.find({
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

  uploadData = await uploadVV(body.orderId, file);

  const data = {
    error: false,
    message: "Profile Image Updated Successfully",
    data: uploadData,
  };
  return data;
};

export const uploadWW = async (_id: string, file: any, body: any) => {
  logger.log(level.info, `>> uploadProfile()`);
  const userExist = await withdrawModel.find({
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

  uploadData = await uploadW(body.orderId, file);

  const data = {
    error: false,
    message: "Profile Image Updated Successfully",
    data: uploadData,
  };
  return data;
};

export const uploadApp = async (file: any, body: any) => {
  logger.log(level.info, `>> uploadProfile()`);
  const userExist = await order.find({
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

  uploadData = await uploadAppeal(body, file);

  const data = {
    error: false,
    message: "Profile Image Updated Successfully",
    data: uploadData,
  };
  console.log(data);
  return data;
};

export const uploadProfile = async (_id: string, file: any, body: any) => {
  logger.log(level.info, `>> uploadProfile()`);
  const userExist = await userModel.find({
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

  uploadData = await uploadProfilePromise(_id, file);

  const data = {
    error: false,
    message: "Profile Image Updated Successfully",
    data: uploadData,
  };
  return data;
};

export const uploadVV = async (_id, file) => {
  let updateData = {};

  return new Promise((resolve, reject) => {
    const res = cloudinary.uploader.upload(file.path);
    res
      .then(async (data) => {
        console.log(data.secure_url);
        updateData = {
          ...updateData,
          metaData: { image: data.secure_url },
        };
        await order.findOneAndUpdate({ orderId: _id }, { $set: updateData });
        fs.unlink(file.path, () => {
          console.log("Success successfully Deleted");
        });
        resolve(updateData);
      })
      .catch((err) => {
        console.log(err);
        fs.unlink(file.path, () => {
          console.log("end successfully Deleted");
        });
        reject(err);
      });
  });
};

export const uploadW = async (_id, file) => {
  let updateData = {};

  return new Promise((resolve, reject) => {
    const res = cloudinary.uploader.upload(file.path);
    res
      .then(async (data) => {
        console.log(data.secure_url);
        updateData = {
          ...updateData,
          metaData: { image: data.secure_url },
          status: "PAYED",
        };
        const a = await withdrawModel.findOneAndUpdate(
          { orderId: _id },
          { $set: updateData }
        );
        const userData = await userModel.findOne({ uid: a.reqUid });
        const u = await userModel.findOneAndUpdate(
          { _id: userData._id },
          {
            $set: {
              balInWithdrawUSDT:
                Number(userData.balInWithdrawUSDT) - Number(a.amount),
            },
          }
        );

        fs.unlink(file.path, () => {
          console.log("Success successfully Deleted");
        });
        resolve(updateData);
      })
      .catch((err) => {
        console.log(err);
        fs.unlink(file.path, () => {
          console.log("end successfully Deleted");
        });
        reject(err);
      });
  });
};

export const uploadAppeal = async (body, file) => {
  let updateData = {};

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload(file.path)
      .then(async (data) => {
        console.log(data.secure_url);
        updateData = {
          ...updateData,
          status: "APPEALED",
          appeal: {
            image: data.secure_url,
            reason: body.reason,
          },
        };
        await order.findOneAndUpdate(
          { orderId: body.orderId },
          { $set: updateData }
        );
        console.log("Here");

        fs.unlink(file.path, () => {
          console.log("Success successfully Deleted");
        });
        resolve(updateData);
      })
      .catch((err) => {
        console.log(err);
        fs.unlink(file.path, () => {
          console.log("end successfully Deleted");
        });
        reject(err);
      });
  });
};

export const uploadProfilePromise = async (_id, file) => {
  let updateData = {};

  return new Promise((resolve, reject) => {
    const res = cloudinary.uploader.upload(file.path);
    res
      .then(async (data) => {
        console.log(data.secure_url);
        updateData = {
          ...updateData,
          avatar: data.secure_url,
        };
        await userModel.findOneAndUpdate({ _id }, { $set: updateData });
        fs.unlink(file.path, () => {
          console.log("Success successfully Deleted");
        });
        resolve(updateData);
      })
      .catch((err) => {
        console.log(err);
        fs.unlink(file.path, () => {
          console.log("end successfully Deleted");
        });
        reject(err);
      });
  });
};

export const uploadCoverImage = async (_id: string, file: any) => {
  logger.log(level.info, `>> uploadCoverImage()`);
  const userExist = await userModel.find({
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

  const uploadData = await uploadCoverPromise(_id, file);

  const data = {
    error: false,
    message: "Cover Image Updated Successfully",
    data: uploadData,
  };
  return data;
};

export const uploadCoverPromise = async (_id, file) => {
  let updateData = {};
  return new Promise((resolve, reject) => {
    const res = cloudinary.uploader.upload(file.path);
    res
      .then(async (data) => {
        console.log(data.secure_url);
        updateData = {
          ...updateData,
          coverImage: data.secure_url,
        };
        await userModel.findOneAndUpdate({ _id }, { $set: updateData });
        fs.unlink(file.path, () => {
          console.log("Success successfully Deleted");
        });
        resolve(updateData);
      })
      .catch((err) => {
        console.log(err);
        fs.unlink(file.path, () => {
          console.log("end successfully Deleted");
        });
        reject(err);
      });
  });
};

export const getTrendingUsers = async (query: any, options: any) => {
  logger.log(level.info, `>> getTrendingUsers()`);
  let pipeline = accountService.sellersListPipeline(options, false);
  let userList = await userModel.aggregate(pipeline);
  if (userList && userList.length > 0) {
    userList = userList.filter(function (val) {
      return val.commission != null && val.commission > 0;
    });
    let countPipeline = accountService.sellersListPipeline(options, true);
    let count = 0;
    const totalCount = await userModel.aggregate(countPipeline);
    count = totalCount[0].total;
    const data = {
      error: false,
      message: "All Top Creator Fetched successfully",
      data: {
        totalItems: count,
        count: count,
        currentPage: Number(query.page),
        itemPerPage: Number(query.limit),
        totalPages:
          Math.round(count / Number(query.limit)) < count / Number(query.limit)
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
      totalPages:
        Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
          ? Math.round(0 / Number(query.limit)) + 1
          : Math.round(0 / Number(query.limit)),
      currentItemCount: userList.length,
      lastPage: 0 / Number(query.limit) <= Number(query.page),
      data: [],
    },
  };
  return data;
};

export const getAllUsers = async (query: any, options: any) => {
  logger.log(level.info, `>> getAllUsers()`);
  let pipeline = accountService.allUserListPipeline(options, query, false);
  let userList = await userModel.aggregate(pipeline);
  if (userList && userList.length > 0) {
    let countPipeline = accountService.allUserListPipeline({}, query, true);
    let count = 0;
    const totalCount = await userModel.aggregate(countPipeline);
    console.log(totalCount);
    count = totalCount[0]?.total;
    const data = {
      error: false,
      message: "All Users Fetched successfully",
      data: {
        totalItems: count,
        count: count,
        currentPage: Number(query.page),
        itemPerPage: Number(query.limit),
        totalPages:
          Math.round(count / Number(query.limit)) < count / Number(query.limit)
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
      totalPages:
        Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
          ? Math.round(0 / Number(query.limit)) + 1
          : Math.round(0 / Number(query.limit)),
      currentItemCount: userList.length,
      lastPage: 0 / Number(query.limit) <= Number(query.page),
      data: [],
    },
  };
  return data;
};

export const getAllUsersEmail = async (query: any, options: any) => {
  logger.log(level.info, `>> getAllUsers()`);
  let pipeline = accountService.allUserListPipelineEmail(options, query, false);
  let userList = await userModel.aggregate(pipeline);
  if (userList && userList.length > 0) {
    userList = userList.map((user) => {
      user.email = decryptText(user.email);
      return user;
    });
    let countPipeline = accountService.allUserListPipelineEmail(
      {},
      query,
      true
    );
    let count = 0;
    const totalCount = await userModel.aggregate(countPipeline);
    console.log(totalCount);
    count = totalCount[0]?.total;
    const data = {
      error: false,
      message: "All Users Fetched successfully",
      data: {
        totalItems: count,
        count: count,
        currentPage: Number(query.page),
        itemPerPage: Number(query.limit),
        totalPages:
          Math.round(count / Number(query.limit)) < count / Number(query.limit)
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
      totalPages:
        Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
          ? Math.round(0 / Number(query.limit)) + 1
          : Math.round(0 / Number(query.limit)),
      currentItemCount: userList.length,
      lastPage: 0 / Number(query.limit) <= Number(query.page),
      data: [],
    },
  };
  return data;
};

export const getAllDeposits = async (query: any, options: any) => {
  logger.log(level.info, `>> getAllUsers()`);
  let pipeline = accountService.allUserDepsPipeline(options, query, false);
  let userList = await usdt.aggregate(pipeline);
  if (userList && userList.length > 0) {
    let countPipeline = accountService.allUserDepsPipeline({}, query, true);
    let count = 0;
    const totalCount = await usdt.aggregate(countPipeline);
    console.log(totalCount);
    count = totalCount[0]?.total;
    const data = {
      error: false,
      message: "All Users Fetched successfully",
      data: {
        totalItems: count,
        count: count,
        currentPage: Number(query.page),
        itemPerPage: Number(query.limit),
        totalPages:
          Math.round(count / Number(query.limit)) < count / Number(query.limit)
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
      totalPages:
        Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
          ? Math.round(0 / Number(query.limit)) + 1
          : Math.round(0 / Number(query.limit)),
      currentItemCount: userList.length,
      lastPage: 0 / Number(query.limit) <= Number(query.page),
      data: [],
    },
  };
  return data;
};

export const getAllWiths = async (query: any, options: any) => {
  logger.log(level.info, `>> getAllUsers()`);
  let pipeline = accountService.allUserWitsPipeline(options, query, false);
  let userList = await withdrawModel.aggregate(pipeline);
  if (userList && userList.length > 0) {
    let countPipeline = accountService.allUserWitsPipeline({}, query, true);
    let count = 0;
    const totalCount = await withdrawModel.aggregate(countPipeline);
    console.log(totalCount);
    count = totalCount[0]?.total;
    const data = {
      error: false,
      message: "All Users Fetched successfully",
      data: {
        totalItems: count,
        count: count,
        currentPage: Number(query.page),
        itemPerPage: Number(query.limit),
        totalPages:
          Math.round(count / Number(query.limit)) < count / Number(query.limit)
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
      totalPages:
        Math.round(0 / Number(query.limit)) < 0 / Number(query.limit)
          ? Math.round(0 / Number(query.limit)) + 1
          : Math.round(0 / Number(query.limit)),
      currentItemCount: userList.length,
      lastPage: 0 / Number(query.limit) <= Number(query.page),
      data: [],
    },
  };
  return data;
};

export const getStatistics = async () => {
  logger.log(level.debug, `>> getStatistics()`);
  let stats = {};
  const totalMints = await nftModel.find({ status: "ACTIVE" }).count();
  stats = { ...stats, totalNftMinted: totalMints };

  const totalSold = await sold.find().count();
  stats = { ...stats, totalNftSold: totalSold };

  const totalSellers = await sold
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

  stats = {
    ...stats,
    totalSeller: totalSellers[0]?.totalSellers
      ? totalSellers[0]?.totalSellers
      : 0,
  };

  const data = {
    error: false,
    message: "Marketplace Statistics fetched Successfully",
    data: stats,
  };
  return data;
};
