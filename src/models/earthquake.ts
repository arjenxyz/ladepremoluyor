// models/earthquake.ts
interface EarthquakeData {
  date: Date | string;
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
  location: string;
  city: string;
}

export default class TEarthquake {
  id: string = crypto.randomUUID();
  date: Date;
  localTime: string;
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
  location: string;
  city: string;

  priority: "low" | "normal" | "high" | "critical" = "low";
  zIndexOffset: 1 | 10 | 100 | 1000 = 1;

  constructor(data: EarthquakeData) {
    const parsedDate = typeof data.date === 'string' ? new Date(data.date) : data.date;
    this.date = parsedDate;
    this.localTime = this.formatToLocalTime(parsedDate);
    
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.depth = data.depth;
    this.magnitude = data.magnitude;
    this.location = data.location;
    this.city = data.city;

    this.calculatePriority();
  }

  private formatToLocalTime(date: Date): string {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Istanbul'
    });
  }

  private calculatePriority(): void {
    if (this.magnitude >= 5.0) {
      this.priority = "critical";
      this.zIndexOffset = 1000;
    } else if (this.magnitude >= 4.0) {
      this.priority = "high";
      this.zIndexOffset = 100;
    } else if (this.magnitude >= 3.0) {
      this.priority = "normal";
      this.zIndexOffset = 10;
    }
  }

  static fromJSON(json: EarthquakeData): TEarthquake {
    return new TEarthquake(json);
  }

  toJSON() {
    return {
      id: this.id,
      date: this.date.toISOString(),
      localTime: this.localTime,
      latitude: this.latitude,
      longitude: this.longitude,
      depth: this.depth,
      magnitude: this.magnitude,
      location: this.location,
      city: this.city,
      priority: this.priority,
      zIndexOffset: this.zIndexOffset
    };
  }
}
