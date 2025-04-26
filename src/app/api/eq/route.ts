import { load } from "cheerio";
import request from "request";
import TEarthquake from "@/models/earthquake";

export async function GET() {
  const earthquakes: TEarthquake[] = [];

  await new Promise((resolve, reject) => {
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

          let result = responseText.split("\n");
          result = result.splice(6, result.length + 1);

          result.forEach((element) => {
            const eqString = element.split(" ");
            const eqInfo = [];
            for (let i = 0; i < eqString.length; i++) {
              if (eqString[i].length > 0) {
                eqInfo.push(eqString[i]);
              }
            }

            if (eqInfo[1]) {
              // Tarih ve saat işleme (DEĞİŞEN KISIM)
              const datePart = eqInfo[0].replace(/\./g, '-');
              const timePart = eqInfo[1];
              const isoDateString = `${datePart}T${timePart}+03:00`; // UTC+3 ISO

              // Diğer veriler
              const latitude = parseFloat(eqInfo[2]);
              const longitude = parseFloat(eqInfo[3]);
              const depth = parseFloat(eqInfo[4]);
              const magnitude = parseFloat(eqInfo[6]);
              const location = eqInfo[8];
              const city = eqInfo[9];

              // Deprem nesnesi (ARTIK STRING OLARAK)
              const earthquake = new TEarthquake(
                isoDateString, // Date değil direkt string
                latitude,
                longitude,
                depth,
                magnitude,
                location,
                city
              );

              // Öncelik atamaları
              if (magnitude >= 2 && magnitude < 4) {
                earthquake.priority = "normal";
                earthquake.zIndexOffset = 10;
              } else if (magnitude >= 4 && magnitude < 6) {
                earthquake.priority = "high";
                earthquake.zIndexOffset = 100;
              } else if (magnitude >= 6) {
                earthquake.priority = "critical";
                earthquake.zIndexOffset = 1000;
              }

              earthquakes.push(earthquake);
            }
          });
          resolve(earthquakes);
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
      "Cache-Control": "s-maxage=300, stale-while-revalidate"
    },
  });
}
