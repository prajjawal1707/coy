
// Set test environment before importing the app or database models.
process.env.NODE_ENV = "test";
process.env.DB_NAME = "coy_discover_test";
process.env.CURRENT_USER_ID = "1";

import { beforeAll, beforeEach, afterAll, describe, expect, it } from "vitest";
import request from "supertest";

const { default: app } = await import("../server.js");
const { sequelize, User, Swipe, Match } = await import("../models/index.js");

async function createTestUsers() {
  await User.bulkCreate([
    {
      id: 1,
      name: "Test User",
      age: 22,
      photo: "https://example.com/user1.jpg",
      bio: "Test account",
      city: "Lucknow",
      college: "Test University",
      interests: ["Music", "Travel"],
    },
    {
      id: 2,
      name: "Aarav",
      age: 23,
      photo: "https://example.com/user2.jpg",
      bio: "Test profile two",
      city: "Delhi",
      college: "Delhi University",
      interests: ["Reading", "Music"],
    },
    {
      id: 3,
      name: "Meera",
      age: 21,
      photo: "https://example.com/user3.jpg",
      bio: "Test profile three",
      city: "Mumbai",
      college: "Mumbai University",
      interests: ["Art", "Travel"],
    },
  ]);
}

describe("Coy Discovery API", () => {
  beforeAll(async () => {
    await sequelize.authenticate();
  });

  beforeEach(async () => {
    // Only the separate test database is reset.
    await sequelize.sync({ force: true });
    await createTestUsers();
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("GET /feed returns available profiles", async () => {
    const response = await request(app).get("/feed");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(2);
    expect(response.body.profiles).toHaveLength(2);
  });

  it("GET /feed excludes profiles already swiped", async () => {
    await Swipe.create({
      fromUserId: 1,
      toUserId: 3,
      action: "PASS",
    });

    const response = await request(app).get("/feed");

    expect(response.status).toBe(200);
    expect(response.body.profiles.map((p) => p.id)).toEqual([2]);
  });

  it("POST /swipe saves a PASS", async () => {
    const response = await request(app)
      .post("/swipe")
      .send({
        toUserId: 2,
        action: "PASS",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.matched).toBe(false);

    const savedSwipe = await Swipe.findOne({
      where: {
        fromUserId: 1,
        toUserId: 2,
      },
    });

    expect(savedSwipe).not.toBeNull();
    expect(savedSwipe.action).toBe("PASS");
  });

  it("rejects duplicate swipes", async () => {
    await request(app)
      .post("/swipe")
      .send({
        toUserId: 2,
        action: "LIKE",
      });

    const response = await request(app)
      .post("/swipe")
      .send({
        toUserId: 2,
        action: "PASS",
      });

    expect(response.status).toBe(409);
  });

  it("creates a match only after a reciprocal LIKE", async () => {
    // Profile 2 has already liked the current user.
    await Swipe.create({
      fromUserId: 2,
      toUserId: 1,
      action: "LIKE",
    });

    // Current user now likes profile 2.
    const swipeResponse = await request(app)
      .post("/swipe")
      .send({
        toUserId: 2,
        action: "LIKE",
      });

    expect(swipeResponse.status).toBe(200);
    expect(swipeResponse.body.matched).toBe(true);

    const matchesResponse = await request(app).get("/matches");

    expect(matchesResponse.status).toBe(200);
    expect(matchesResponse.body.count).toBe(1);
    expect(matchesResponse.body.matches[0].profile.id).toBe(2);
  });

  it("does not expose incoming likes as matches", async () => {
    // Profile 2 likes the current user, but the current user
    // has not liked profile 2 yet.
    await Swipe.create({
      fromUserId: 2,
      toUserId: 1,
      action: "LIKE",
    });

    const matchesResponse = await request(app).get("/matches");

    expect(matchesResponse.status).toBe(200);
    expect(matchesResponse.body.count).toBe(0);

    // The feed must not expose incoming-like information.
    const feedResponse = await request(app).get("/feed");
    const profile = feedResponse.body.profiles.find(
      (p) => p.id === 2
    );

    expect(profile).toBeDefined();
    expect(profile).not.toHaveProperty("likedYou");
  });

  it("rejects invalid swipe data", async () => {
    const response = await request(app)
      .post("/swipe")
      .send({
        toUserId: "not-a-number",
        action: "MAYBE",
      });

    expect(response.status).toBe(400);
  });

  it("rejects swiping on your own profile", async () => {
    const response = await request(app)
      .post("/swipe")
      .send({
        toUserId: 1,
        action: "LIKE",
      });

    expect(response.status).toBe(400);
  });
});
