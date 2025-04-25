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

  constructor(
    date: Date | string,
    latitude: number,
    longitude: number,
    depth: number,
    magnitude: number,
    location: string,
    city: string,
  ) {
    const parsedDate = typeof date === 'string' ? new Date(date) : date;
    this.date = parsedDate;
    this.localTime = this.formatToLocalTime(parsedDate);
    
    this.latitude = latitude;
    this.longitude = longitude;
    this.depth = depth;
    this.magnitude = magnitude;
    this.location = location;
    this.city = city;

    this.calculatePriority();
  }

  private formatToLocalTime(date: Date): string {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Istanbul',
      hour12: false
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

  // DÜZELTİLMİŞ KISIM (any yerine interface)
  static fromJSON(json: {
    date: Date | string;
    latitude: number;
    longitude: number;
    depth: number;
    magnitude: number;
    location: string;
    city: string;
  }): TEarthquake {
    return new TEarthquake(
      json.date,
      json.latitude,
      json.longitude,
      json.depth,
      json.magnitude,
      json.location,
      json.city
    );
  }

  toJSON(): {
    id: string;
    date: string;
    localTime: string;
    latitude: number;
    longitude: number;
    depth: number;
    magnitude: number;
    location: string;
    city: string;
    priority: "low" | "normal" | "high" | "critical";
    zIndexOffset: 1 | 10 | 100 | 1000;
  } {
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
