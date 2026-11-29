
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 18,
        max: 100,
        isInt: true,
      },
    },

    photo: {
      type: DataTypes.STRING(1000),
      allowNull: false,
    },

    bio: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    college: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    interests: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
  },
  {
    tableName: "users",
    timestamps: true,
    indexes: [
      { fields: ["city"] },
    ],
  }
);

export default User;
