import { getStore } from "@netlify/blobs";

const IDS = ["site", "110", "111", "112", "113", "114", "115", "electron", "periodic", "ionic", "covalent", "metallic", "imf", "formula", "mole", "atom", "matter", "organic", "redox", "acidbase", "precip", "pptrule", "conc", "bond", "oxnum", "oxbal", "half", "echem"];

// 每次瀏覽寫入一筆獨立紀錄，多人同時開啟也不會互相覆蓋
export default async (req) => {
  const store = getStore({ name: "views", consistency: "strong" });
  const id = new URL(req.url).searchParams.get("id");
  if (req.method === "POST") {
    if (!IDS.includes(id)) return new Response("bad id", { status: 400 });
    await store.set(`${id}/${Date.now()}-${crypto.randomUUID()}`, "1");
  }
  const counts = {};
  await Promise.all(IDS.map(async (k) => {
    counts[k] = (await store.list({ prefix: `${k}/` })).blobs.length;
  }));
  return Response.json(counts, { headers: { "Cache-Control": "no-store" } });
};

export const config = { path: "/api/count" };
