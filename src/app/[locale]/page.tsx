"use client";

import EqDataError from "@/components/map/eq-data-error";
import EqLoading from "@/components/map/eq-loading";
import TEarthquake from "@/models/earthquake";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// 1. DYNAMIC IMPORT DÜZELTMESİ
const DynamicMap = dynamic(
  () => import("@/components/map/map").then((mod) => mod.MapContent),
  {
    ssr: false,
    loading: () => <EqLoading />
  }
);

export default function Page() {
  const router = useRouter();
  const [data, setData] = useState<TEarthquake[] | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => router.refresh(), 60000);
    
    const fetchData = async () => {
      try {
        const res = await fetch("/api/eq", { next: { revalidate: 3600 } });
        if (!res.ok) throw new Error("Veri alınamadı");
        setData(await res.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Bilinmeyen hata");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => clearInterval(interval);
  }, [router]);

  // 2. HATA MESAJI PROP'U İLE KULLANIM
  if (error) return <EqDataError />;
  if (isLoading) return <EqLoading />;
  if (!data) return <EqDataError />;

  // 3. TİPLİ PROP GEÇİŞİ
  return <DynamicMap data={data} />;
}
