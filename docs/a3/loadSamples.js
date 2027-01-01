// Run in the practice database from the repository root.
const fs = require("fs");
const names = ["members", "trainers", "plans", "workouts", "dailyActivity"];

for (const name of names) {
  const text = fs.readFileSync("data/samples/" + name + ".json", "utf8");
  // EJSON keeps the workout date as a MongoDB date.
  const sample = EJSON.parse(text);
  const collection = db.getCollection(name);

  // Keep existing records if this file is run again.
  if (collection.findOne({ _id: sample._id }) === null) {
    collection.insertOne(sample);
    print("Added " + name);
  } else {
    print("Already loaded " + name);
  }
}
