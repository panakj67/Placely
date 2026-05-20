import "dotenv/config";

import { connectDb } from "../config/db.js";
import { Problem } from "../models/Problem.js";
import { TestCase } from "../models/TestCase.js";
import { DSA_PROBLEMS_SEED } from "../seeds/dsaProblems.seed.js";

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  await connectDb(mongoUri);

  const seedItems = Array.isArray(DSA_PROBLEMS_SEED) ? DSA_PROBLEMS_SEED : [];
  if (seedItems.length !== 5) {
    throw new Error(`Expected exactly 20 seed problems, got ${seedItems.length}`);
  }

  for (let index = 0; index < seedItems.length; index += 1) {
    const item = seedItems[index];
    const { tests, ...problemPayload } = item;

    const orderIndex = Number.isFinite(Number(problemPayload.orderIndex)) ? Number(problemPayload.orderIndex) : index + 1;

    const problemDoc = await Problem.findOneAndUpdate(
      { slug: problemPayload.slug },
      {
        $set: {
          ...problemPayload,
          orderIndex,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await TestCase.deleteMany({ problemId: problemDoc._id });

    const normalizedTests = (Array.isArray(tests) ? tests : []).map((t, i) => ({
      problemId: problemDoc._id,
      stdin: String(t?.stdin ?? ""),
      expectedOutput: String(t?.expectedOutput ?? ""),
      sample: !!t?.sample,
      weight: Number.isFinite(Number(t?.weight)) ? Number(t.weight) : 1,
      orderIndex: i,
    }));

    if (normalizedTests.length) {
      await TestCase.insertMany(normalizedTests);
    }

    // eslint-disable-next-line no-console
    console.log(`Seeded: ${problemDoc.slug}`);
  }

  // eslint-disable-next-line no-console
  console.log("Done.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
