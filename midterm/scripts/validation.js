// Each test uses an invalid copy and checks MongoDB's actual error code.
function expectError(collection, sample, label, expectedCode) {
  try {
    collection.insertOne(sample);
  } catch (error) {
    if (error.code !== expectedCode) throw error;
    print("PASS  " + label + "  code " + error.code);
    return;
  }
  // If validation is missing, clean up only the copy this test just inserted.
  collection.deleteOne({ _id: sample._id });
  throw new Error("Unexpected insert: " + label);
}

const trainer = db.trainers.findOne({ _id: "T0012" });
trainer._id = "T9900";
trainer.active = "yes";
expectError(db.trainers, trainer, "Non-boolean active", 121);

const plan = db.plans.findOne({ _id: "P0084" });
plan._id = "P9900";
plan.exercises[0].sets = 0;
expectError(db.plans, plan, "Zero exercise sets", 121);

const member = db.members.findOne({ _id: "M1042" });
member._id = "M9900";
expectError(db.members, member, "Duplicate email", 11000);
member.email = "check@example.org";
member.planIds = ["P0084", "P0084"];
expectError(db.members, member, "Repeated plan ID", 121);
member.planIds = ["P0084", "P0085", "P0086", "P0087"];
expectError(db.members, member, "Four saved plans", 121);

const workout = db.workouts.findOne({ _id: "W018264" });
workout._id = "W990000";
workout.effort = 11;
expectError(db.workouts, workout, "Effort above ten", 121);
workout.effort = 7;
workout.finishedAt = "2026-12-02";
expectError(db.workouts, workout, "String instead of date", 121);

const day = db.dailyActivity.findOne({ _id: "M1042/2026-12-01" });
day._id = "M1042/2026-12-20";
day.day = "2026-12-20";
day.steps += 1;
expectError(db.dailyActivity, day, "Incorrect daily sum", 121);
day.steps -= 1;
day.hours.pop();
expectError(db.dailyActivity, day, "Only 23 hours", 121);
day.hours.push(0);
day.day = "2026-02-30";
day._id = "M1042/2026-02-30";
expectError(db.dailyActivity, day, "Invalid calendar day", 121);
