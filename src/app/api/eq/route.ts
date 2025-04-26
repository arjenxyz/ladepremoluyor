// src/app/api/eq/route.ts
import { load } from "cheerio";
import request from "request";
import TEarthquake from "@/models/earthquake";

export async function GET() {
  const earthquakes: TEarthquake[] = [];

  await new Promise<void>((resolve, reject) => {
    request("http://www.koeri.boun.edu.tr/scripts/lst0.asp", (error, response, html) => {
      if (error) {
        return reject(error);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Status code: ${response.statusCode}`));
      }

      const $ = load(html);
      const text = $("pre").text();
      const lines = text.split("\n").slice(6);

      lines.forEach((line) => {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 9) return;

        // Tarih ve saat parçaları
        const [year, month, day] = parts[0].split("/").map(Number);
        const [hour, minute, second] = parts[1].split(":").map(Number);

        // UTC olarak oluştur, sonra +3 saat ekle
        const dtUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
        dtUtc.setHours(dtUtc.getHours() + 3);

        const latitude  = parseFloat(parts[2]);
        const longitude = parseFloat(parts[3]);
        const depth     = parseFloat(parts[4]);
        const magnitude = parseFloat(parts[6]);
        const location  = parts[8];
        const city      = parts[9] || "";

        const eq = new TEarthquake(
          dtUtc,
          latitude,
          longitude,
          depth,
          magnitude,
          location,
          city
        );

        // Öncelik ve zIndex ayarı
        if (magnitude >= 6) {
          eq.priority = "critical"; eq.zIndexOffset = 1000;
        } else if (magnitude >= 4) {
          eq.priority = "high";     eq.zIndexOffset = 100;
        } else if (magnitude >= 2) {
          eq.priority = "normal";   eq.zIndexOffset = 10;
        }

        earthquakes.push(eq);
      });

      resolve();
    });
  });

  return new Response(JSON.stringify(earthquakes), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
