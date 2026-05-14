"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useBrandStore } from "@/store/brand";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ContentListPage() {
  const { activeBrand } = useBrandStore();
  const brandId = activeBrand?.id ?? "1";
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchPage(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, brandId]);

  async function fetchPage(p: number) {
    setLoading(true);
    try {
      const res = await api.get<any>(`/brands/${brandId}/content?page=${p}&pageSize=${pageSize}`);
      setItems(res.items ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Contenus</h2>
      <div className="grid grid-cols-3 gap-4">
        {items.map((it) => (
          <div key={it.id} className="border rounded p-3 bg-bg-base cursor-pointer" onClick={() => router.push(`/content?contentId=${it.id}`)}>
            <div className="h-36 bg-bg-subtle rounded overflow-hidden mb-2 flex items-center justify-center">
              {it.mediaThumbUrls && it.mediaThumbUrls[0] ? (
                <img src={it.mediaThumbUrls[0]} alt="thumb" className="object-cover h-full w-full" />
              ) : it.mediaUrls && it.mediaUrls[0] ? (
                <img src={it.mediaUrls[0]} alt="media" className="object-cover h-full w-full" />
              ) : (
                <div className="text-text-disabled">No media</div>
              )}
            </div>
            <p className="text-sm line-clamp-3">{it.finalText}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-text-disabled">{new Date(it.createdAt).toLocaleString()}</span>
              <Button size="sm" onClick={() => router.push(`/content?contentId=${it.id}`)}>Open</Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-between items-center">
        <div className="text-sm">Total: {total}</div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
          <Button variant="ghost" size="sm" disabled={page * pageSize >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}
