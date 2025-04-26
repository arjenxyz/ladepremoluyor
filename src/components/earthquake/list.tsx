import { useFormatter, useNow } from 'next-intl';
import { FC } from 'react';
import TEarthquake from '@/models/earthquake';
import L from 'leaflet';

interface ListProps {
  map: L.Map | null;
  data: TEarthquake[];
  onItemClick?: (item: TEarthquake) => void;
}

export const List: FC<ListProps> = ({ map, data, onItemClick }) => {
  const format = useFormatter();
  // 1) Next-Intl’den UTC zamanını al
  const nowUtc = useNow();
  // 2) Elle +3 saat ekle, böylece TRT zamanı elde et
  const nowTr = new Date(nowUtc.getTime() + 3 * 60 * 60 * 1000);

  if (!map) return null;

  return (
    <div className='w-full'>
      {data.map((eq, index) => {
        // eq.date zaten completeDate olarak TRT zamanındaydı,
        // ama emin olmak için Date nesnesine dönüştürelim:
        const eventDate = new Date(eq.date);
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
                })}{' '}
                • {format.relativeTime(eventDate, nowTr)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
