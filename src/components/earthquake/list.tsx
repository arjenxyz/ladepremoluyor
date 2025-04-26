import { useFormatter } from 'next-intl';
import { FC } from 'react';
import TEarthquake from '@/models/earthquake';
import L from 'leaflet';
import { utcToZonedTime } from 'date-fns-tz'; // Yeni eklenen kütüphane

interface ListProps {
  map: L.Map | null;
  data: TEarthquake[];
  onItemClick?: (item: TEarthquake) => void;
}

export const List: FC<ListProps> = ({ map, data, onItemClick }) => {
  const format = useFormatter();
  
  // 1. UTC+3 zaman dilimini sabit olarak tanımla
  const TIMEZONE = 'Europe/Istanbul';
  
  // 2. Anlık zamanı UTC+3'e çevir
  const now = utcToZonedTime(new Date(), TIMEZONE);

  if (!map) return null;

  return (
    <div className='w-full'>
      {data.map((eq, index) => {
        // 3. Veritabanındaki tarihi UTC+3'e göre parse et
        const eventDate = utcToZonedTime(new Date(eq.date), TIMEZONE);

        return (
          <div
            key={index}
            className='flex items-start gap-2 mb-3 border-b-1 border-gray-50 w-full dark:border-gray-900 dark:hover:bg-gray-950 hover:bg-gray-100 cursor-pointer p-3 rounded-sm'
            onClick={() => {
              const latLng = [eq.latitude, eq.longitude] as [number, number];
              map.closePopup();
              map.flyTo(latLng, 14, { animate: true });
              onItemClick?.(eq);
            }}
          >
            <div
              className={`rounded-sm bg-gray-200 w-10 text-center font-semibold priority-${eq.priority} dark:text-gray-800`}
            >
              {eq.magnitude}
            </div>
            <div className='flex flex-col'>
              <span className='font-medium'>{eq.location}</span>
              <span className='text-gray-500 text-sm'>
                {eq.depth} km {' • '}
                {format.dateTime(eventDate, {
                  hour: 'numeric',
                  minute: 'numeric',
                  timeZone: TIMEZONE // 4. Saat dilimini açıkça belirt
                })}{' '}
                • {format.relativeTime(eventDate, now)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
