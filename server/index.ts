import mongoose from "mongoose";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

async function connectWithRetry(mongoUrl: string, mongoDb: string, attempt = 1): Promise<void> {
  try {
    await mongoose.connect(`${mongoUrl}/${mongoDb}`);
    console.log("DB connection established.");
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      console.warn(`DB connection attempt ${attempt} failed. Retrying in ${RETRY_DELAY_MS}ms...`);
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      return connectWithRetry(mongoUrl, mongoDb, attempt + 1);
    }
    console.error(`DB connection failed after ${MAX_RETRIES} attempts.`, err);
  }
}

export default async () => {
  if (process.env.SKIP_DB === 'true') {
    console.log("DB connection skipped (build mode).");
    return;
  }

  const mongoUrl = process.env.MONGODBURL || process.env.NUXT_MONGODBURL;
  const mongoDb = process.env.MONGODDATABASE || process.env.NUXT_MONGODDATABASE;

  if (!mongoUrl || !mongoDb) {
    console.error("DB connection skipped: MONGODBURL or MONGODDATABASE not set.");
    return;
  }

  mongoose.set("bufferTimeoutMS", 30000);
  await connectWithRetry(mongoUrl, mongoDb);
};
