
import { Op } from "sequelize";

import {
  sequelize,
  User,
  Swipe,
  Match,
} from "../models/index.js";

import { CURRENT_USER_ID } from "../config/currentUser.js";

export async function getFeed() {
  const swipedProfiles = await Swipe.findAll({
    attributes: ["toUserId"],
    where: {
      fromUserId: CURRENT_USER_ID,
    },
    raw: true,
  });

  const excludedIds = [
    CURRENT_USER_ID,
    ...swipedProfiles.map((swipe) => swipe.toUserId),
  ];

  const profiles = await User.findAll({
    where: {
      id: {
        [Op.notIn]: excludedIds,
      },
    },
    attributes: [
      "id",
      "name",
      "age",
      "photo",
      "bio",
      "city",
      "college",
      "interests",
    ],
    order: [["id", "ASC"]],
  });

  return profiles;
}

export async function recordSwipe(toUserId, action) {
  if (toUserId === CURRENT_USER_ID) {
    const error = new Error("You cannot swipe on yourself");
    error.statusCode = 400;
    throw error;
  }

  const result = await sequelize.transaction(
    async (transaction) => {
      // Lock both user rows in a consistent order.
      // This serializes simultaneous opposite-direction likes.
      const userIds = [
        CURRENT_USER_ID,
        toUserId,
      ].sort((a, b) => a - b);

      const lockedUsers = await User.findAll({
        where: {
          id: {
            [Op.in]: userIds,
          },
        },
        attributes: ["id"],
        order: [["id", "ASC"]],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (lockedUsers.length !== 2) {
        const error = new Error("Profile not found");
        error.statusCode = 404;
        throw error;
      }

      const existingSwipe = await Swipe.findOne({
        where: {
          fromUserId: CURRENT_USER_ID,
          toUserId,
        },
        transaction,
      });

      if (existingSwipe) {
        const error = new Error(
          "You have already swiped on this profile"
        );
        error.statusCode = 409;
        throw error;
      }

      await Swipe.create(
        {
          fromUserId: CURRENT_USER_ID,
          toUserId,
          action,
        },
        { transaction }
      );

      let matched = false;
      let matchId = null;

      if (action === "LIKE") {
        const reciprocalLike = await Swipe.findOne({
          where: {
            fromUserId: toUserId,
            toUserId: CURRENT_USER_ID,
            action: "LIKE",
          },
          transaction,
        });

        if (reciprocalLike) {
          const userOneId = Math.min(
            CURRENT_USER_ID,
            toUserId
          );

          const userTwoId = Math.max(
            CURRENT_USER_ID,
            toUserId
          );

          const [match] = await Match.findOrCreate({
            where: {
              userOneId,
              userTwoId,
            },
            defaults: {
              userOneId,
              userTwoId,
            },
            transaction,
          });

          matched = true;
          matchId = match.id;
        }
      }

      return {
        matched,
        matchId,
      };
    }
  );

  return result;
}

export async function getMatches() {
  const matches = await Match.findAll({
    where: {
      [Op.or]: [
        { userOneId: CURRENT_USER_ID },
        { userTwoId: CURRENT_USER_ID },
      ],
    },
    include: [
      {
        model: User,
        as: "userOne",
        attributes: [
          "id",
          "name",
          "age",
          "photo",
          "bio",
          "city",
          "college",
          "interests",
        ],
      },
      {
        model: User,
        as: "userTwo",
        attributes: [
          "id",
          "name",
          "age",
          "photo",
          "bio",
          "city",
          "college",
          "interests",
        ],
      },
    ],
    order: [["matchedAt", "DESC"]],
  });

  return matches.map((match) => {
    const otherUser =
      match.userOneId === CURRENT_USER_ID
        ? match.userTwo
        : match.userOne;

    return {
      matchId: match.id,
      matchedAt: match.matchedAt,
      profile: otherUser,
    };
  });
}
