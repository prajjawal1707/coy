
import sequelize from "./database.js";

async function testDatabase() {
  try {
    await sequelize.authenticate();

    console.log("MySQL connection established successfully!");

    await sequelize.close();
  } catch (error) {
    console.error("Unable to connect to MySQL:");
    console.error(error.message);

    process.exitCode = 1;
  }
}

testDatabase();
