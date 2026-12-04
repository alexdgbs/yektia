import mongoose from "mongoose";

export const transactionNotSupported = (error) =>
  error?.code === 20 ||
  /replica set|transaction numbers/i.test(error?.message || "");

export async function withOptionalTransaction(work) {
  try {
    return await mongoose.connection.transaction(async (session) =>
      work(session),
    );
  } catch (error) {
    if (!transactionNotSupported(error)) throw error;
    return work(null);
  }
}

export const sessionOptions = (session) => (session ? { session } : {});

export const sessionQuery = (query, session) =>
  session ? query.session(session) : query;

export function restoreUpdate(before) {
  const set = {};
  const unset = {};
  for (const [key, value] of Object.entries(before || {})) {
    if (key === "_id" || key === "__v" || key === "createdAt") continue;
    if (value === undefined) unset[key] = 1;
    else set[key] = value;
  }
  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  return update;
}
