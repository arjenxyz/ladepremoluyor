import { load } from "cheerio";
import axios from "axios"; // ✅ request yerine axios kullanıyoruz
import TEarthquake from "@/models/earthquake";

export async function GET() {
  const earthquakes: TEarthquake[] = [];

  try {
    // axios ile HTML verisini çekiyoruz
    const { data: html } = await axios.get("http://www.koeri.boun.edu.tr/scripts/lst0.asp");

    const $ = load(html);
    const responseText = $("pre").text();

    // Veriyi satırlara ayıralım
    const lines = responseText.split("\n").slice(6); // İlk 6 satırı atıyoruz

    lines.forEach((line) => {
      const eqString = line.trim().split(/\s+/); // Araları boşlukla ayır

      if (eqString.length < 9) return; // Eksik veri varsa geç

      const [dateStr, timeStr, latitudeStr, longitudeStr, depthStr, , magnitudeStr, , location, city] = eqString;

      // Tarih ve saat formatı: YYYY/MM/DD ve HH:MM:SS
      const [year, month, day] = dateStr.split("/").map(Number);
      const [hour, minute, second] = timeStr.split(":").map(Number);
      const completeDate = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
      completeDate.setHours(completeDate.getHours() + 3); // Türkiye saati ekliyoruz

      // Veriyi parse etme
      const latitude = parseFloat(latitudeStr);
      const longitude = parseFloat(longitudeStr);
      const depth = parseFloat(depthStr);
      const magnitude = parseFloat(magnitudeStr);

      // Deprem nesnesini oluştur
      const earthquake = new TEarthquake(
        completeDate,
        latitude,
        longitude,
        depth,
        magnitude,
        location,
        city || "",
      );

      // Öncelik ve zIndex belirleme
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

    // JSON formatında cevap dönüyoruz
    return new Response(JSON.stringify(earthquakes), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error fetching earthquake data:", error);
    return new Response(
      JSON.stringify({ error: "Veri yüklenirken bir hata oluştu." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
