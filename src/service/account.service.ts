export const creatorsListPipeline = (extraParams: any, count: boolean) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};

export const sellersListPipeline = (extraParams: any, count: boolean) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};

export const allUserListPipeline = (
  extraParams: any,
  query: any,
  count: boolean
) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};

export const allUserListPipelineEmail = (
  extraParams: any,
  query: any,
  count: boolean
) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};

export const allUserDepsPipeline = (
  extraParams: any,
  query: any,
  count: boolean
) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};

export const allUserWitsPipeline = (
  extraParams: any,
  query: any,
  count: boolean
) => {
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
    if (extraParams.skip) pipeline.push({ $skip: Number(extraParams.skip) });
    if (extraParams.limit) pipeline.push({ $limit: Number(extraParams.limit) });
  }

  return pipeline;
};
