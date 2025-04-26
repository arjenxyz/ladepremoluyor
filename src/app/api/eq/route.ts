import { load } from "cheerio";
import request from "request";
import TEarthquake from "@/models/earthquake";

export async function GET() {
  const earthquakes: TEarthquake[] = [];

  await new Promise<void>((resolve, reject) => {
    request(
      "http://www.koeri.boun.edu.tr/scripts/lst0.asp",
      (error, response, html) => {
        if (error) {
          reject(error);
          return;
        }
        if (response.statusCode === 200) {
          const loadedHtml = load(html);
          const responseText = loadedHtml("pre").text();

          // Başlık satırlarını at ve veri satırlarını al
           const lines = responseText.split("\n").slice(6);


          lines.forEach((line) => {
            // Boşluklardan kurtulup array'e çevir
            const parts = line
              .split(" ")
              .filter((s) => s.length > 0);

            // En az tarih ve saat olmalı
            if (parts.length < 2) return;

            // Tarih ve saat
            const dateRaw = parts[0].replace(/\./g, "-"); // "2023.12.31" → "2023-12-31"
            let timeRaw = parts[1];
            if (!timeRaw.includes(":")) {
              timeRaw = `${timeRaw}:00`;
            }
            const [Y, M, D] = dateRaw.split("-").map(Number);
            const [h, m, s]  = timeRaw.split(":").map(Number);

            // 1) UTC timestamp
            const utcTs = Date.UTC(Y, M - 1, D, h, m, s);
            // 2) TRT için +3 saat
            const completeDate = new Date(utcTs + 3 * 60 * 60 * 1000);

            // Diğer veriler
            const latitude  = parseFloat(parts[2]);
            const longitude = parseFloat(parts[3]);
            const depth     = parseFloat(parts[4]);
            const magnitude = parseFloat(parts[6]);
            const location  = parts[8] || "";
            const city      = parts[9] || "";

            const earthquake = new TEarthquake(
              completeDate,
              latitude,
              longitude,
              depth,
              magnitude,
              location,
              city
            );

            // Öncelik ve z-index
            if (magnitude >= 6) {
              earthquake.priority = "critical";
              earthquake.zIndexOffset = 1000;
            } else if (magnitude >= 4) {
              earthquake.priority = "high";
              earthquake.zIndexOffset = 100;
            } else if (magnitude >= 2) {
              earthquake.priority = "normal";
              earthquake.zIndexOffset = 10;
            }

            earthquakes.push(earthquake);
          });

          resolve();
        } else {
          reject(new Error(`Status code: ${response.statusCode}`));
        }
      }
    );
  });

  return new Response(JSON.stringify(earthquakes), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "s-maxage=300, stale-while-revalidate",
    },
  });
}
