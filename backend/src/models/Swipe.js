
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Swipe = sequelize.define(
  "Swipe",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    fromUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    toUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    action: {
      type: DataTypes.ENUM("LIKE", "PASS"),
      allowNull: false,
    },
  },
  {
    tableName: "swipes",
    timestamps: true,

    indexes: [
      {
        unique: true,
        fields: ["fromUserId", "toUserId"],
        name: "unique_user_swipe",
      },
      {
        fields: ["toUserId", "action"],
      },
    ],

    validate: {
      cannotSwipeSelf() {
        if (this.fromUserId === this.toUserId) {
          throw new Error("Users cannot swipe on themselves");
        }
      },
    },
  }
);

export default Swipe;
