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
            const parts = line
              .split(" ")
              .filter((s) => s.length > 0);

            if (parts.length < 2) return;

            // Tarih ve saat
            const dateRaw = parts[0].replace(/\./g, "-"); // "2023.12.31" → "2023-12-31"
            let timeRaw = parts[1];
            if (!timeRaw.includes(":")) {
              timeRaw = `${timeRaw}:00`; // Zaman yoksa :00 ekle
            }

            const [Y, M, D] = dateRaw.split("-").map(Number);
            const [h, m, s] = timeRaw.split(":").map(Number);

            // Tarih objesini oluştur
            const localDate = new Date(Y, M - 1, D, h, m, s);
            localDate.setHours(localDate.getHours() - 3); // Türkiye saatine göre saat düzenle (UTC+3)

            // Diğer veriler
            const latitude = parseFloat(parts[2]);
            const longitude = parseFloat(parts[3]);
            const depth = parseFloat(parts[4]);
            const magnitude = parseFloat(parts[6]);
            const location = parts[8] || "";
            const city = parts[9] || "";

            // Deprem nesnesini oluştur
            const earthquake = new TEarthquake(
              localDate,
              latitude,
              longitude,
              depth,
              magnitude,
              location,
              city
            );

            // Öncelik ve z-index belirle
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

  // Veriyi JSON olarak döndür
  return new Response(JSON.stringify(earthquakes), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "s-maxage=300, stale-while-revalidate", // Cache kontrolü
    },
  });
}
