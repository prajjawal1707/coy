
import sequelize from "../config/database.js";

import User from "./User.js";
import Swipe from "./Swipe.js";
import Match from "./Match.js";

// User -> Swipe relationships
User.hasMany(Swipe, {
  foreignKey: "fromUserId",
  as: "outgoingSwipes",
  onDelete: "CASCADE",
});

User.hasMany(Swipe, {
  foreignKey: "toUserId",
  as: "incomingSwipes",
  onDelete: "CASCADE",
});

Swipe.belongsTo(User, {
  foreignKey: "fromUserId",
  as: "sender",
});

Swipe.belongsTo(User, {
  foreignKey: "toUserId",
  as: "receiver",
});

// User -> Match relationships
User.hasMany(Match, {
  foreignKey: "userOneId",
  as: "matchesAsUserOne",
  onDelete: "CASCADE",
});

User.hasMany(Match, {
  foreignKey: "userTwoId",
  as: "matchesAsUserTwo",
  onDelete: "CASCADE",
});

Match.belongsTo(User, {
  foreignKey: "userOneId",
  as: "userOne",
});

Match.belongsTo(User, {
  foreignKey: "userTwoId",
  as: "userTwo",
});

export {
  sequelize,
  User,
  Swipe,
  Match,
};
