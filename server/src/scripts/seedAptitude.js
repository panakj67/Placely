import "dotenv/config";

import { connectDb } from "../config/db.js";
import { AptitudeCategory } from "../models/AptitudeCategory.js";
import { AptitudeTopic } from "../models/AptitudeTopic.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { APTITUDE_SEED } from "../seeds/aptitude.seed.js";

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  await connectDb(mongoUri);

  const categories = Array.isArray(APTITUDE_SEED) ? APTITUDE_SEED : [];
  if (categories.length !== 3) {
    throw new Error(`Expected exactly 3 aptitude categories, got ${categories.length}`);
  }

  const flattenedQuestions = [];

  await Promise.all([
    AptitudeCategory.deleteMany({}),
    AptitudeTopic.deleteMany({}),
    McqQuestion.deleteMany({}),
  ]);

  for (const category of categories) {
    const categoryDoc = await AptitudeCategory.create({
      name: category.name,
      sortOrder: category.sortOrder ?? 0,
    });

    for (const topic of category.topics || []) {
      const topicDoc = await AptitudeTopic.create({
        categoryId: categoryDoc._id,
        name: topic.name,
        sortOrder: topic.sortOrder ?? 0,
      });

      for (const item of topic.questions || []) {
        flattenedQuestions.push({
          category: category.name,
          topic: topic.name,
          difficulty: item.difficulty,
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanation: item.explanation,
          categoryId: categoryDoc._id,
          topicId: topicDoc._id,
        });
      }
    }
  }

  if (flattenedQuestions.length !== 480) {
    throw new Error(`Expected exactly 75 aptitude questions, got ${flattenedQuestions.length}`);
  }

  await McqQuestion.insertMany(flattenedQuestions.map(({ categoryId, topicId, ...row }) => row));

  // eslint-disable-next-line no-console
  console.log(`Seeded ${categories.length} aptitude categories, ${flattenedQuestions.length} questions.`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
