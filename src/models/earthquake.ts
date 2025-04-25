export interface IEarthquakeData {
  date: Date | string;
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
  location: string;
  city: string;
}

export default class TEarthquake {
  readonly id: string = crypto.randomUUID();
  readonly date: Date;
  readonly localTime: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly depth: number;
  readonly magnitude: number;
  readonly location: string;
  readonly city: string;
  
  priority: "low" | "normal" | "high" | "critical";
  zIndexOffset: 1 | 10 | 100 | 1000;

  constructor(data: IEarthquakeData) {
    // Zaman işlemleri
    this.date = typeof data.date === 'string' ? new Date(data.date) : data.date;
    this.localTime = this.date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Istanbul',
      hour12: false
    });

    // Coğrafi veriler
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.depth = data.depth;
    this.magnitude = data.magnitude;
    this.location = data.location;
    this.city = data.city || "Belirtilmemiş";

    // Öncelik hesaplama
    [this.priority, this.zIndexOffset] = this.calculatePriority();
  }

  private calculatePriority(): ["low" | "normal" | "high" | "critical", 1 | 10 | 100 | 1000] {
    if (this.magnitude >= 6.0) return ["critical", 1000];
    if (this.magnitude >= 4.0) return ["high", 100];
    if (this.magnitude >= 2.0) return ["normal", 10];
    return ["low", 1];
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
