import { load } from "cheerio";
import request from "request";
import TEarthquake, { IEarthquakeData } from "@/models/earthquake";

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
          const result = responseText.split("\n").slice(6);

          result.forEach((element) => {
            const eqInfo = element.split(" ").filter(item => item.length > 0);

            if (eqInfo[1]) {
              const date = new Date(eqInfo[0]);
              const [hours, minutes, seconds] = eqInfo[1].split(":");
              const completeDate = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                Number(hours),
                Number(minutes),
                Number(seconds)
              );

              const earthquake = new TEarthquake({
                date: completeDate,
                latitude: parseFloat(eqInfo[2]),
                longitude: parseFloat(eqInfo[3]),
                depth: parseFloat(eqInfo[4]),
                magnitude: parseFloat(eqInfo[6]),
                location: eqInfo[8],
                city: eqInfo[9] || "Belirtilmemiş"
              } as IEarthquakeData);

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
    headers: { "Content-Type": "application/json" },
  });
}
