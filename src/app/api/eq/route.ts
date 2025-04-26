// src/app/api/eq/route.ts
import { load } from "cheerio";
import request from "request";
import TEarthquake from "@/models/earthquake";

export async function GET() {
  const earthquakes: TEarthquake[] = [];

  await new Promise<void>((resolve, reject) => {
    request("http://www.koeri.boun.edu.tr/scripts/lst0.asp", (err, res, html) => {
      if (err) return reject(err);
      if (res.statusCode !== 200) return reject(new Error(`Status: ${res.statusCode}`));

      const $ = load(html);
      const text = $("pre").text();
      const lines = text.split("\n").slice(6);

      for (const line of lines) {
        const cols = line.trim().split(/\s+/);
        if (cols.length < 9) continue;

        // 1) Tarih formatı: YYYY/MM/DD
        const dateStr = cols[0];               // örn: "2025/04/26"
        const [year, month, day] = dateStr.split("/").map((s) => parseInt(s, 10));

        // 2) Saat formatı: HH:MM:SS
        const timeStr = cols[1];               // örn: "13:45:12"
        const [hour, minute, second] = timeStr.split(":").map((s) => parseInt(s, 10));

        // 3) UTC olarak oluştur, sonra +3 saat (Türkiye)
        const dt = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
        dt.setHours(dt.getHours() + 3);

        // Diğer alanlar
        const latitude  = parseFloat(cols[2]);
        const longitude = parseFloat(cols[3]);
        const depth     = parseFloat(cols[4]);
        const magnitude = parseFloat(cols[6]);
        const location  = cols[8];
        const city      = cols[9] || "";

        // Deprem nesnesi
        const eq = new TEarthquake(dt, latitude, longitude, depth, magnitude, location, city);

        // Öncelik
        if (magnitude >= 6) {
          eq.priority = "critical"; eq.zIndexOffset = 1000;
        } else if (magnitude >= 4) {
          eq.priority = "high";     eq.zIndexOffset = 100;
        } else if (magnitude >= 2) {
          eq.priority = "normal";   eq.zIndexOffset = 10;
        }

        earthquakes.push(eq);
      }

      resolve();
    });
  });

  return new Response(JSON.stringify(earthquakes), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
