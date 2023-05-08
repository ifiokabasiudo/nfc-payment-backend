"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.allUserWitsPipeline = exports.allUserDepsPipeline = exports.allUserListPipelineEmail = exports.allUserListPipeline = exports.sellersListPipeline = exports.creatorsListPipeline = void 0;
const creatorsListPipeline = (extraParams, count) => {
    let pipeline = [];
    pipeline = [
        ...pipeline,
        {
            $lookup: {
                let: { userId: { $toString: "$_id" } },
                from: "nfts",
                pipeline: [{ $match: { $expr: { $eq: ["$creatorId", "$$userId"] } } }],
                as: "nftData",
            },
        },
        { $unwind: "$nftData" },
        {
            $group: {
                _id: "$_id",
                //totalPolygonSold: { $sum: { $toDouble: "$ownerData.price" } },
                username: { $first: "$username" },
                avatar: { $first: "$avatar" },
                coverImage: { $first: "$coverImage" },
                fullName: { $first: "$fullName" },
                bio: { $first: "$bio" },
            },
        },
        {
            $lookup: {
                let: { userId: { $toString: "$_id" } },
                from: "collections",
                pipeline: [{ $match: { $expr: { $eq: ["$ownerId", "$$userId"] } } }],
                as: "collectionsData",
            },
        },
        {
            $project: {
                _id: 0,
                userId: "$_id",
                totalSold: 1,
                fullName: 1,
                username: 1,
                bio: 1,
                avatar: 1,
                totalCreation: 1,
                totalEthSold: 1,
                coverImage: 1,
                totalPolygonSold: 1,
                totalCollection: { $size: "$collectionsData" },
                createdAt: 1,
            },
        },
        { $sort: { totalSold: -1 } },
        { $sort: { totalCollection: -1 } },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.creatorsListPipeline = creatorsListPipeline;
const sellersListPipeline = (extraParams, count) => {
    let pipeline = [];
    pipeline = [...pipeline, { $match: { role: "USER" } }];
    pipeline = [
        ...pipeline,
        {
            $project: {
                _id: 0,
                commission: { $toDouble: "$commission" },
                firstName: 1,
                lastName: 1,
                username: 1,
                createdAt: 1,
            },
        },
        { $sort: { commission: -1 } },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.sellersListPipeline = sellersListPipeline;
const allUserListPipeline = (extraParams, query, count) => {
    let pipeline = [];
    let search = query.search;
    if (!query.search) {
        search = "";
    }
    if (query.uid) {
        pipeline = [...pipeline, { $match: { uid: query.uid } }];
    }
    if (query.type) {
        pipeline = [...pipeline, { $match: { role: query.type } }];
    }
    if (query.kyc) {
        pipeline = [...pipeline, { $match: { kycStatus: query.kyc } }];
    }
    pipeline = [
        ...pipeline,
        {
            $project: {
                _id: 1,
                email: 1,
                uid: 1,
                firstName: 1,
                lastName: 1,
                username: 1,
                address: 1,
                wallet: 1,
                mobileNumber: 1,
                password: 1,
                securityPassword: 1,
                status: 1,
                googleId: 1,
                authProvider: 1,
                verificationCode: 1,
                balance: { $toDouble: "$balance" },
                balInSale: 1,
                balInWithdrawal: 1,
                role: 1,
                createdAt: 1,
                updatedAt: 1,
                resetPasswordToken: 1,
                tokenCreatedAt: 1,
                selectedChannel: 1,
                verificationCreatedAt: 1,
                selling: 1,
                avatar: 1,
                commission: 1,
                coverImage: 1,
                kycStatus: 1,
            },
        },
        { $sort: { createdAt: -1 } },
        { $sort: { balance: -1 } },
        {
            $match: {
                $or: [
                    { username: { $regex: search, $options: "i" } },
                    { uid: { $regex: search, $options: "i" } },
                    { mobileNumber: { $regex: search, $options: "i" } },
                    { firstName: { $regex: search, $options: "i" } },
                    { lastName: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.allUserListPipeline = allUserListPipeline;
const allUserListPipelineEmail = (extraParams, query, count) => {
    let pipeline = [];
    if (query.uid) {
        pipeline = [...pipeline, { $match: { uid: query.uid } }];
    }
    if (query.type) {
        pipeline = [...pipeline, { $match: { role: query.type } }];
    }
    if (query.kyc) {
        pipeline = [...pipeline, { $match: { kycStatus: query.kyc } }];
    }
    pipeline = [
        ...pipeline,
        {
            $project: {
                _id: 0,
                email: 1,
            },
        },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.allUserListPipelineEmail = allUserListPipelineEmail;
const allUserDepsPipeline = (extraParams, query, count) => {
    let pipeline = [];
    let search = query.search;
    if (!query.search) {
        search = "";
    }
    if (query.uid) {
        // pipeline = [...pipeline, { $match: { uid: query.uid } }];
    }
    pipeline = [
        ...pipeline,
        {
            $lookup: {
                let: { to: "$to" },
                from: "users",
                pipeline: [
                    {
                        $match: { $expr: { $eq: ["$address", "$$to"] } },
                    },
                ],
                as: "userData",
            },
        },
    ];
    pipeline = [
        ...pipeline,
        {
            $project: {
                amount: 1,
                tx: 1,
                from: 1,
                to: 1,
                rate: 1,
                uid: { $arrayElemAt: ["$userData.uid", 0] },
                username: { $arrayElemAt: ["$userData.username", 0] },
                value: 1,
                event: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        },
        { $sort: { createdAt: -1 } },
        {
            $match: {
                $or: [
                    { uid: { $regex: search, $options: "i" } },
                    { username: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.allUserDepsPipeline = allUserDepsPipeline;
const allUserWitsPipeline = (extraParams, query, count) => {
    let pipeline = [];
    let search = query.search;
    if (!query.search) {
        search = "";
    }
    if (query.status) {
        pipeline = [...pipeline, { $match: { status: query.status } }];
    }
    pipeline = [
        ...pipeline,
        {
            $project: {
                amount: 1,
                address: 1,
                orderId: 1,
                reqUsername: 1,
                reqId: 1,
                reqUid: 1,
                type: 1,
                metaData: 1,
                status: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        },
        { $sort: { createdAt: -1 } },
        { $sort: { metaData: 1 } },
        {
            $match: {
                $or: [
                    { reqUid: { $regex: search, $options: "i" } },
                    { reqUsername: { $regex: search, $options: "i" } },
                ],
            },
        },
    ];
    if (count) {
        pipeline.push({ $count: "total" });
    }
    if (extraParams) {
        if (extraParams.skip)
            pipeline.push({ $skip: Number(extraParams.skip) });
        if (extraParams.limit)
            pipeline.push({ $limit: Number(extraParams.limit) });
    }
    return pipeline;
};
exports.allUserWitsPipeline = allUserWitsPipeline;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWNjb3VudC5zZXJ2aWNlLmpzIiwic291cmNlUm9vdCI6Ii4vc3JjLyIsInNvdXJjZXMiOlsic2VydmljZS9hY2NvdW50LnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQU8sTUFBTSxvQkFBb0IsR0FBRyxDQUFDLFdBQWdCLEVBQUUsS0FBYyxFQUFFLEVBQUU7SUFDdkUsSUFBSSxRQUFRLEdBQUcsRUFBRSxDQUFDO0lBQ2xCLFFBQVEsR0FBRztRQUNULEdBQUcsUUFBUTtRQUNYO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxFQUFFLFNBQVMsRUFBRSxNQUFNLEVBQUUsRUFBRTtnQkFDdEMsSUFBSSxFQUFFLE1BQU07Z0JBQ1osUUFBUSxFQUFFLENBQUMsRUFBRSxNQUFNLEVBQUUsRUFBRSxLQUFLLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxZQUFZLEVBQUUsVUFBVSxDQUFDLEVBQUUsRUFBRSxFQUFFLENBQUM7Z0JBQ3RFLEVBQUUsRUFBRSxTQUFTO2FBQ2Q7U0FDRjtRQUNELEVBQUUsT0FBTyxFQUFFLFVBQVUsRUFBRTtRQUV2QjtZQUNFLE1BQU0sRUFBRTtnQkFDTixHQUFHLEVBQUUsTUFBTTtnQkFDWCxnRUFBZ0U7Z0JBQ2hFLFFBQVEsRUFBRSxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUU7Z0JBQ2pDLE1BQU0sRUFBRSxFQUFFLE1BQU0sRUFBRSxTQUFTLEVBQUU7Z0JBQzdCLFVBQVUsRUFBRSxFQUFFLE1BQU0sRUFBRSxhQUFhLEVBQUU7Z0JBQ3JDLFFBQVEsRUFBRSxFQUFFLE1BQU0sRUFBRSxXQUFXLEVBQUU7Z0JBQ2pDLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUU7YUFDeEI7U0FDRjtRQUNEO1lBQ0UsT0FBTyxFQUFFO2dCQUNQLEdBQUcsRUFBRSxFQUFFLE1BQU0sRUFBRSxFQUFFLFNBQVMsRUFBRSxNQUFNLEVBQUUsRUFBRTtnQkFDdEMsSUFBSSxFQUFFLGFBQWE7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