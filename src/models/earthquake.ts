// @/models/earthquake.ts
export default class TEarthquake {
  id: string = crypto.randomUUID();
  date: string; // Date → string olarak değiştirildi
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
  location: string;
  city: string;

  priority: "low" | "normal" | "high" | "critical" = "low";
  zIndexOffset: 1 | 10 | 100 | 1000 = 1;

  /**
   * Yeni Constructor:
   * @param {string} date - ISO 8601 formatında UTC+3 zaman string'i ("2024-03-15T10:38:00+03:00")
   */
  constructor(
    date: string, // Artık string kabul ediyor
    latitude: number,
    longitude: number,
    depth: number,
    magnitude: number,
    location: string,
    city: string,
  ) {
    this.date = date;
    this.latitude = latitude;
    this.longitude = longitude;
    this.depth = depth;
    this.magnitude = magnitude;
    this.location = location;
    this.city = city;
  }
}
