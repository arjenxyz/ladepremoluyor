import { NextResponse } from 'next/server';
import { load } from 'cheerio';
import TEarthquake, { IEarthquakeData } from '@/models/earthquake';

export const dynamic = 'force-dynamic'; // Vercel'de cache'i devre dışı bırakır

export async function GET() {
  try {
    const response = await fetch('http://www.koeri.boun.edu.tr/scripts/lst0.asp');
    const html = await response.text();
    const $ = load(html);
    const data = $('pre').text().split('\n').slice(7);

    const earthquakes = data
      .map(line => {
        const columns = line.split(' ').filter(col => col.trim().length > 0);
        if (columns.length < 10) return null;

        const [dateStr, timeStr] = columns.slice(0, 2);
        const dateParts = dateStr.split('.');
        const timeParts = timeStr.split(':');
        
        const quakeDate = new Date(
          Date.UTC(
            parseInt(dateParts[2]),
            parseInt(dateParts[1]) - 1,
            parseInt(dateParts[0]),
            parseInt(timeParts[0]),
            parseInt(timeParts[1]),
            parseInt(timeParts[2])
          )
        );

        return new TEarthquake({
          date: quakeDate,
          latitude: parseFloat(columns[2]),
          longitude: parseFloat(columns[3]),
          depth: parseFloat(columns[4]),
          magnitude: parseFloat(columns[6]),
          location: columns[8],
          city: columns[9] || "Belirtilmemiş"
        } as IEarthquakeData);
      })
      .filter(Boolean) as TEarthquake[];

    return NextResponse.json(earthquakes);
  } catch (error) {
    console.error('Deprem verisi alınamadı:', error);
    return NextResponse.json(
      { error: 'Deprem verileri alınamadı' },
      { status: 500 }
    );
  }
}
