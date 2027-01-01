// Run with mongosh against a new practice database.
const collections = ["trainers", "plans", "members", "workouts", "dailyActivity"];
for (const name of collections) {
  if (db.getCollectionNames().includes(name)) {
    throw new Error("Collection already exists: " + name + ". Choose a fresh database.");
  }
}

// These ID formats are shared by the collections and their references.
const trainerId = { bsonType: "string", pattern: "^T[0-9]{4}$" };
const memberId = { bsonType: "string", pattern: "^M[0-9]{4}$" };
const planId = { bsonType: "string", pattern: "^P[0-9]{4}$" };
const planTitle = { bsonType: "string", minLength: 1, maxLength: 100 };
const personName = { bsonType: "string", minLength: 1, maxLength: 80 };
const dailyGoal = { bsonType: "int", minimum: 1000, maximum: 50000 };

// 1. A trainer can own several plans.
db.createCollection("trainers", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "name", "specialty", "active"],
    additionalProperties: false,
    properties: {
      _id: trainerId,
      name: personName,
      specialty: { enum: ["strength", "mobility", "endurance"] },
      active: { bsonType: "bool" }
    }
  } }
});

// 2. Embed the exercises in their training order.
db.createCollection("plans", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "trainerId", "title", "level", "exercises"],
    additionalProperties: false,
    properties: {
      _id: planId,
      trainerId: trainerId,
      title: planTitle,
      level: { enum: ["beginner", "intermediate", "advanced"] },
      exercises: {
        bsonType: "array", minItems: 1, maxItems: 12,
        items: {
          bsonType: "object",
          required: ["name", "sets", "reps"],
          additionalProperties: false,
          properties: {
            name: { bsonType: "string", minLength: 1, maxLength: 60 },
            sets: { bsonType: "int", minimum: 1, maximum: 10 },
            reps: { bsonType: "int", minimum: 1, maximum: 100 }
          }
        }
      }
    }
  } }
});

// 3. Each member can save up to three different plans.
db.createCollection("members", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "name", "email", "stepGoal", "planIds"],
    additionalProperties: false,
    properties: {
      _id: memberId,
      name: personName,
      email: { bsonType: "string", maxLength: 254, pattern: "^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$" },
      stepGoal: dailyGoal,
      planIds: { bsonType: "array", maxItems: 3, uniqueItems: true, items: planId }
    }
  } }
});
db.members.createIndex({ email: 1 }, { unique: true });

// 4. Keep the title as it was when the member finished the session.
db.createCollection("workouts", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "memberId", "plan", "finishedAt", "durationMin", "effort"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^W[0-9]{6,12}$" },
      memberId: memberId,
      plan: {
        bsonType: "object", required: ["id", "title"], additionalProperties: false,
        properties: { id: planId, title: planTitle }
      },
      finishedAt: { bsonType: "date" },
      durationMin: { bsonType: "int", minimum: 1, maximum: 360 },
      effort: { bsonType: "int", minimum: 1, maximum: 10 }
    }
  } }
});

// 5. One member, one local day, exactly 24 hourly counts.
db.createCollection("dailyActivity", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "memberId", "day", "goal", "hours", "steps", "revision"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "string" },
        memberId: memberId,
        day: { bsonType: "string", pattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" },
        goal: dailyGoal,
        hours: {
          bsonType: "array", minItems: 24, maxItems: 24,
          items: { bsonType: "int", minimum: 0, maximum: 20000 }
        },
        steps: { bsonType: "int", minimum: 0, maximum: 480000 },
        revision: { bsonType: "int", minimum: 0 }
      }
    },
    // Cross-field rules keep the key and the computed total consistent.
    $expr: { $and: [
      { $eq: ["$_id", { $concat: ["$memberId", "/", "$day"] }] },
      { $eq: ["$steps", { $sum: "$hours" }] },
      { $eq: ["$day", { $dateToString: {
        format: "%Y-%m-%d",
        date: { $dateFromString: { dateString: "$day", format: "%Y-%m-%d", onError: null } }
      } }] }
    ] }
  }
});
db.dailyActivity.createIndex({ memberId: 1, day: 1 }, { unique: true });
print("Created 5 validated collections in " + db.getName());
