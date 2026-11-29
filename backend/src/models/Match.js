
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Match = sequelize.define(
  "Match",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    userOneId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    userTwoId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    matchedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "matches",
    timestamps: true,

    indexes: [
      {
        unique: true,
        fields: ["userOneId", "userTwoId"],
        name: "unique_match_pair",
      },
    ],

    validate: {
      validPair() {
        if (
          this.userOneId >= this.userTwoId
        ) {
          throw new Error(
            "Match IDs must be stored in ascending order"
          );
        }
      },
    },
  }
);

export default Match;
