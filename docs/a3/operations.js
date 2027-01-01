// O1. Find one member's progress for one day.
// The first object selects the day. The second selects the fields to show.
const progress = db.dailyActivity.findOne(
  { memberId: "M1042", day: "2027-01-12" },
  { _id: 0, steps: 1, goal: 1 }
);
printjson(progress);

// O2. The tracker sends all 24 hours, starting at midnight.
// Version 4 adds 1300 steps for 17:00. The earlier hours are unchanged.
const newRevision = 4;
const hourlySteps = [
  0, 0, 0, 0, 0, 0, 250, 860, 670, 350, 520, 430,
  1050, 710, 320, 490, 600, 1300, 0, 0, 0, 0, 0, 0
];

// Add the hourly counts once to get the daily total.
let totalSteps = 0;
for (const count of hourlySteps) {
  totalSteps += count;
}

// $lt accepts only a newer version. $set saves all three values together.
const result = db.dailyActivity.updateOne(
  { memberId: "M1042", day: "2027-01-12", revision: { $lt: newRevision } },
  { $set: { hours: hourlySteps, steps: totalSteps, revision: newRevision } },
  { writeConcern: { w: "majority" } }
);
printjson(result);

// O3. P0084 is the first ID in the member's list of saved plans.
// The exercises are already inside the plan.
const plan = db.plans.findOne(
  { _id: "P0084" },
  { _id: 0, title: 1, level: 1, exercises: 1 }
);
printjson(plan);
