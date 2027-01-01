# Fitness club and tracker

Assignment 3, Topic 9, SE-2527

## Team members

- Baubek Serikbay
- Maussymzhan Makazhan
- Kuralay Bekbolatkyzy

## How the tracker works

Aigerim saves the plan **Full body foundations**. The plan includes the exercises in training order. When Aigerim completes it, a separate workout keeps the original title. Her daily step count lives in a separate record for each day in Astana.

- [ERD](docs/a3/ERD.png) shows the people, plans and activities.
- [CRD](docs/a3/CRD.png) shows the five MongoDB collections and their links.
- [Sample data](data/samples/) contains one synthetic document per collection.

## Run the example

Start your local MongoDB server. Open a terminal in the folder that contains this README and start the MongoDB shell.

```sh
mongosh
```

Use an empty practice database. Enter these lines in mongosh, one at a time.

```js
use fitness_a3
load("docs/a3/loadSamples.js")
load("docs/a3/operations.js")
```

[loadSamples.js](docs/a3/loadSamples.js) loads the five examples. Running it again keeps existing records. The three assignment queries are in [operations.js](docs/a3/operations.js).

## What to check

| Query | What it does | First run |
| --- | --- | --- |
| O1 | Find the member and day. Show steps and goal only. | 6,250 steps out of 8,000 |
| O2 | Add up the 24 hourly counts. Save the total, counts and version together. | One document changes |
| O3 | Open plan P0084 by its ID. | Goblet squat, dumbbell row, incline push-up |

Check the updated day directly in mongosh.

```js
db.dailyActivity.findOne({ memberId: "M1042", day: "2027-01-12" }, { _id: 0, steps: 1, goal: 1, revision: 1 })
```

Expect 7,550 steps, a goal of 8,000 and revision 4. That leaves 450 steps.

## Try a repeat upload

Run `load("docs/a3/operations.js")` again. O1 now shows 7,550 steps. In O2, `$lt` checks whether the stored version is lower than the incoming version. Both are 4, so `matchedCount` is 0. The same 1,300 steps cannot be counted twice.
