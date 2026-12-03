// Serverless function on Vercel: stores all reports as one JSON value in Upstash Redis
const STORE_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const STORE_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function store(command, body) {
  const response = await fetch(`${STORE_URL}/${command}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${STORE_TOKEN}` },
    body: body,
  });
  return response.json();
}

export default async function handler(req, res) {
  if (!STORE_URL || !STORE_TOKEN) {
    return res.status(500).json({ error: "Storage is not set up" });
  }

  // Download
  if (req.method === "GET") {
    const data = await store("get/reports");
    return res.status(200).json(data.result ? JSON.parse(data.result) : []);
  }

  // Upload
  if (req.method === "POST") {
    const reports = Array.isArray(req.body) ? req.body : [];
    await store("set/reports", JSON.stringify(reports));
    return res.status(200).json({ saved: reports.length });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
