
import "dotenv/config";

import { sequelize, User, Swipe } from "../models/index.js";

const demoProfiles = [
  ["Aarav", "Finding little adventures in everyday life.", "Lucknow", ["Travel", "Photography", "Music"]],
  ["Meera", "Coffee lover, music enthusiast and weekend explorer.", "Delhi", ["Coffee", "Reading", "Movies"]],
  ["Ishaan", "Building dreams and collecting memories.", "Mumbai", ["Fitness", "Football", "Gaming"]],
  ["Ananya", "A little bit of chaos, a lot of kindness.", "Lucknow", ["Art", "Fashion", "Dancing"]],
  ["Rohan", "Here for meaningful conversations and good vibes.", "Pune", ["Food", "Hiking", "Music"]],
  ["Kiara", "Sunsets, playlists and spontaneous plans.", "Jaipur", ["Travel", "Music", "Books"]],
  ["Kabir", "Exploring new places and trying new food.", "Bangalore", ["Food", "Travel", "Fitness"]],
  ["Aisha", "Collecting memories, not things.", "Hyderabad", ["Photography", "Art", "Movies"]],
  ["Arjun", "Tech enthusiast with a creative side.", "Delhi", ["Technology", "Startups", "Books"]],
  ["Sana", "Life is better with good music.", "Chandigarh", ["Music", "Dancing", "Travel"]],
  ["Reyansh", "Always up for an adventure.", "Lucknow", ["Hiking", "Football", "Photography"]],
  ["Diya", "Finding beauty in the little things.", "Mumbai", ["Art", "Reading", "Coffee"]],
  ["Vivaan", "Weekend explorer and weekday dreamer.", "Pune", ["Gaming", "Technology", "Movies"]],
  ["Myra", "A foodie who loves discovering new places.", "Jaipur", ["Food", "Travel", "Fashion"]],
  ["Aditya", "Music, mountains and meaningful talks.", "Bangalore", ["Music", "Hiking", "Books"]],
  ["Tara", "Creative mind, curious heart.", "Hyderabad", ["Art", "Photography", "Reading"]],
  ["Dev", "Building things and chasing sunsets.", "Delhi", ["Startups", "Fitness", "Travel"]],
  ["Ira", "Books, coffee and long conversations.", "Lucknow", ["Reading", "Coffee", "Movies"]],
  ["Krish", "Sports lover and amateur photographer.", "Chandigarh", ["Football", "Fitness", "Photography"]],
  ["Zoya", "Making every day a little more colorful.", "Mumbai", ["Fashion", "Art", "Dancing"]],
  ["Neil", "Curious about the world and its stories.", "Pune", ["Travel", "Books", "Technology"]],
  ["Riya", "Good food and even better company.", "Jaipur", ["Food", "Movies", "Music"]],
  ["Atharv", "Learning something new every day.", "Bangalore", ["Technology", "Gaming", "Fitness"]],
  ["Naina", "Sunshine mixed with a little creativity.", "Lucknow", ["Photography", "Fashion", "Travel"]],
  ["Yash", "Exploring life one playlist at a time.", "Delhi", ["Music", "Gaming", "Movies"]],
  ["Aanya", "Dream big, stay kind.", "Hyderabad", ["Reading", "Art", "Coffee"]],
  ["Veer", "Adventure seeker and sports enthusiast.", "Mumbai", ["Hiking", "Football", "Travel"]],
  ["Sara", "Finding stories in every journey.", "Pune", ["Travel", "Photography", "Books"]],
  ["Dhruv", "A little nerdy, a lot curious.", "Chandigarh", ["Technology", "Startups", "Movies"]],
  ["Mira", "Dancing through life with good vibes.", "Jaipur", ["Dancing", "Music", "Fashion"]]
];

// These profile indexes have already liked the demo user.
// This information is stored only in the private Swipes table.
const incomingLikeIndexes = [1, 5, 9, 14, 19, 24];

async function seedDatabase() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const existingUsers = await User.count();

    if (existingUsers > 0) {
      throw new Error(
        "Database already contains users. Seed cancelled to prevent duplicates. Use a fresh database for reseeding."
      );
    }

    await sequelize.transaction(async (transaction) => {
      // Create the demo logged-in user.
      const currentUser = await User.create(
        {
          name: "Alex",
          age: 23,
          photo: "https://i.pravatar.cc/700?img=12",
          bio: "Here to discover meaningful connections.",
          city: "Lucknow",
          college: "Demo University",
          interests: ["Travel", "Music", "Technology"],
        },
        { transaction }
      );

      // Create all 30 discoverable profiles.
      const createdProfiles = [];

      for (let index = 0; index < demoProfiles.length; index++) {
        const [name, bio, city, interests] = demoProfiles[index];

        const profile = await User.create(
          {
            name,
            age: 20 + (index % 6),
            photo: `https://i.pravatar.cc/700?img=${index + 10}`,
            bio,
            city,
            college:
              index % 2 === 0
                ? "University Campus"
                : "City College",
            interests,
          },
          { transaction }
        );

        createdProfiles.push(profile);
      }

      // Create private incoming Likes.
      const incomingSwipes = incomingLikeIndexes.map((index) => ({
        fromUserId: createdProfiles[index].id,
        toUserId: currentUser.id,
        action: "LIKE",
      }));

      await Swipe.bulkCreate(incomingSwipes, { transaction });

      console.log("Demo user created:", currentUser.id);
      console.log("Profiles created:", createdProfiles.length);
      console.log("Private incoming Likes:", incomingSwipes.length);
    });

    console.log("Database seeding completed successfully!");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seedDatabase();
