import TEarthquake from "@/models/earthquake";
import { useTranslations } from "next-intl";
import { FC } from "react";
import { Popup } from "react-leaflet";

interface PopUpContentProps {
  item: TEarthquake;
}

const PopUpContent: FC<PopUpContentProps> = ({ item }) => {
  const t = useTranslations("Map");

  // +3 saat farkı ekle
  const earthquakeDate = new Date(item.date);
  earthquakeDate.setHours(earthquakeDate.getHours() + 3); // +3 saat ekliyoruz

  // Tarihi yerel formatta düzenle
  const formattedDate = earthquakeDate.toLocaleString();

  return (
    <Popup>
      <ul className="list-none text-sm/6">
        <li>{t("Magnitude", { magnitude: item.magnitude })}</li>
        <li>{t("Depth", { depth: item.depth })}</li>
        <li>{t("Date", { date: formattedDate })}</li>
        <li>{t("Coordinates", { latitude: item.latitude, longitude: item.longitude })}</li>
        <li>{t("Location", { location: item.location })}</li>
        <li>{t("City", { location: item.location, city: item.city })}</li>
      </ul>
    </Popup>
  );
};

export default PopUpContent;
