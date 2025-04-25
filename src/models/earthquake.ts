export default class TEarthquake {
  id: string = crypto.randomUUID();
  date: Date;
  localTime: string; // Yeni eklenen alan - Türkiye saat dilimine göre formatlanmış zaman
  latitude: number;
  longitude: number;
  depth: number;
  magnitude: number;
  location: string;
  city: string;

  priority: "low" | "normal" | "high" | "critical" = "low";
  zIndexOffset: 1 | 10 | 100 | 1000 = 1;

  /**
   * Creates an instance of TEarthquake.
   * @param {Date | string} date - The date of the earthquake (Date object or ISO string)
   * @param {number} latitude - The latitude of the earthquake.
   * @param {number} longitude - The longitude of the earthquake.
   * @param {number} depth - The depth of the earthquake.
   * @param {number} magnitude - The magnitude of the earthquake.
   * @param {string} location - The location of the earthquake.
   * @param {string} city - The city affected by the earthquake.
   * @returns {TEarthquake} An instance of TEarthquake.
   */
  constructor(
    date: Date | string,
    latitude: number,
    longitude: number,
    depth: number,
    magnitude: number,
    location: string,
    city: string,
  ) {
    // Tarih işlemleri
    const parsedDate = typeof date === 'string' ? new Date(date) : date;
    this.date = parsedDate;
    this.localTime = this.formatToLocalTime(parsedDate); // Otomatik yerel saat dönüşümü
    
    // Diğer özellikler
    this.latitude = latitude;
    this.longitude = longitude;
    this.depth = depth;
    this.magnitude = magnitude;
    this.location = location;
    this.city = city;

    // Öncelik hesaplaması
    this.calculatePriority();
  }

  /**
   * Formats date to local Turkish time (Europe/Istanbul)
   * @private
   * @param {Date} date - Date to format
   * @returns {string} Formatted time string (HH:mm)
   */
  private formatToLocalTime(date: Date): string {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Istanbul',
      hour12: false
    });
  }

  /**
   * Calculates priority based on magnitude
   * @private
   */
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

  /**
   * Creates TEarthquake instance from JSON data
   * @static
   * @param {any} json - JSON data
   * @returns {TEarthquake} New TEarthquake instance
   */
  static fromJSON(json: any): TEarthquake {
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

  /**
   * Converts instance to plain object
   * @returns {object} Plain object representation
   */
  toJSON(): object {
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
