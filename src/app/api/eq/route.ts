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
              // Tarih ve saat düzenlemesi (UTC+3 için)
              const datePart = eqInfo[0].replace(/\./g, '-'); // 2023.12.31 → 2023-12-31
              const timePart = eqInfo[1];
              const dateTimeString = `${datePart}T${timePart}`;
              const completeDate = new Date(dateTimeString);
              completeDate.setHours(completeDate.getHours() + 3);
              // Koordinat ve diğer veriler
              const latitude = parseFloat(eqInfo[2]);
              const longitude = parseFloat(eqInfo[3]);
              const depth = parseFloat(eqInfo[4]);
              const magnitude = parseFloat(eqInfo[6]);
              const location = eqInfo[8];
              const city = eqInfo[9];

              // Deprem nesnesini oluştur
              const earthquake = new TEarthquake(
                completeDate,
                latitude,
                longitude,
                depth,
                magnitude,
                location,
                city
              );

              // Büyüklüğe göre öncelik belirleme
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
      "Cache-Control": "s-maxage=300, stale-while-revalidate" // 5 dakika cache
    },
  });
}
