"use client";

import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { useNow } from "@/hooks/use-now";
import { fetchScheduleRange } from "@/services/aladhan";
import { dateKey, addDays } from "@/lib/prayer";
import { dueReminders } from "@/lib/reminders";
import { saveLocation, saveMethod, saveReminderSettings } from "@/app/actions/prayer";
import { DEFAULT_METHOD } from "@/lib/methods";
import { PRAYER_LABEL, type LocationValue, type PrayerTimings, type ReminderSetting, type ScheduleByDate } from "@/types/prayer";

const LOCAL_LOCATION_KEY = "muslim-daily:lokasi"; // hanya lokasi untuk tamu, bukan data ibadah
const SCHEDULE_DAYS = 8; // hari ini + 7 hari, plus besok untuk countdown setelah Isya

export interface ScheduleState {
  status: "idle" | "loading" | "ready" | "error";
  byDate: ScheduleByDate;
  error?: string;
}

interface PrayerContextValue {
  now: Date | null;
  todayKey: string | null;
  tomorrowKey: string | null;
  location: LocationValue | null;
  method: string;
  reminders: ReminderSetting[];
  canPersist: boolean;
  schedule: ScheduleState;
  retry: () => void;
  setLocation: (loc: LocationValue) => Promise<string | null>;
  setMethod: (key: string) => Promise<string | null>;
  saveReminders: (list: ReminderSetting[]) => Promise<string | null>;
  notificationPermission: NotificationPermission | "unsupported";
  requestNotificationPermission: () => Promise<NotificationPermission | "unsupported">;
}

const PrayerContext = createContext<PrayerContextValue | null>(null);

export function usePrayer(): PrayerContextValue {
  const ctx = useContext(PrayerContext);
  if (!ctx) throw new Error("usePrayer harus dipakai di dalam ScheduleProvider");
  return ctx;
}

export function timingsFor(schedule: ScheduleState, key: string | null): PrayerTimings | undefined {
  return key ? schedule.byDate[key] : undefined;
}

interface Props {
  initialLocation: LocationValue | null;
  initialMethod: string | null;
  initialReminders: ReminderSetting[];
  canPersist: boolean;
  children: ReactNode;
}

export function ScheduleProvider({ initialLocation, initialMethod, initialReminders, canPersist, children }: Props) {
  const now = useNow();
  const [location, setLocationState] = useState<LocationValue | null>(initialLocation);
  const [method, setMethodState] = useState<string>(initialMethod ?? DEFAULT_METHOD);
  const [reminders, setReminders] = useState<ReminderSetting[]>(initialReminders);
  const [schedule, setSchedule] = useState<ScheduleState>({ status: "idle", byDate: {} });
  const [attempt, setAttempt] = useState(0);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const firedRef = useRef<Set<string>>(new Set());

  const todayKey = now ? dateKey(now) : null;
  const tomorrowKey = now ? dateKey(addDays(now, 1)) : null;
  const lat = location?.latitude;
  const lng = location?.longitude;

  // Lokasi tamu dibaca dari perangkat setelah mount (tidak ada di server).
  useEffect(() => {
    if (canPersist || initialLocation) return;
    try {
      const raw = localStorage.getItem(LOCAL_LOCATION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LocationValue;
        if (typeof parsed.latitude === "number" && typeof parsed.longitude === "number") {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLocationState(parsed);
        }
      }
    } catch {
      // Data lokal rusak: abaikan dan minta pengguna memilih lokasi lagi.
    }
  }, [canPersist, initialLocation]);

  useEffect(() => {
    if (typeof Notification !== "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPermission(Notification.permission);
    }
  }, []);

  // Jadwal diambil ulang saat lokasi, metode, atau tanggal berubah.
  useEffect(() => {
    if (lat === undefined || lng === undefined || !todayKey) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSchedule((s) => ({ ...s, status: "loading", error: undefined }));
    fetchScheduleRange(lat, lng, method, todayKey, SCHEDULE_DAYS)
      .then((byDate) => {
        if (active) setSchedule({ status: "ready", byDate });
      })
      .catch((e: unknown) => {
        if (active)
          setSchedule({
            status: "error",
            byDate: {},
            error: e instanceof Error ? e.message : "Gagal memuat jadwal salat.",
          });
      });
    return () => {
      active = false;
    };
  }, [lat, lng, method, todayKey, attempt]);

  // Pengingat: berjalan selama aplikasi terbuka (lihat batasan di halaman Jadwal).
  const todayTimings = todayKey ? schedule.byDate[todayKey] : undefined;
  useEffect(() => {
    if (!todayKey || !todayTimings) return;
    const enabled = reminders.some((r) => r.aktif);
    if (!enabled) return;

    const check = () => {
      const due = dueReminders(todayTimings, new Date(), reminders, todayKey, firedRef.current);
      for (const d of due) {
        firedRef.current.add(d.id);
        const jam = `${String(d.at.getHours()).padStart(2, "0")}:${String(d.at.getMinutes()).padStart(2, "0")}`;
        const body = d.menit === 0 ? `Sekarang pukul ${jam}` : `${d.menit} menit lagi, pukul ${jam}`;
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification(`Waktunya ${PRAYER_LABEL[d.key]}`, { body, tag: d.id });
          } catch {
            // Beberapa browser seluler tidak mengizinkan Notification langsung.
          }
        }
      }
    };

    check();
    const id = setInterval(check, 15_000);
    return () => clearInterval(id);
  }, [todayTimings, todayKey, reminders]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  const setLocation = useCallback(
    async (loc: LocationValue): Promise<string | null> => {
      if (canPersist) {
        const res = await saveLocation(loc);
        if (!res.ok) return res.error;
      } else {
        try {
          localStorage.setItem(LOCAL_LOCATION_KEY, JSON.stringify(loc));
        } catch {
          return "Lokasi tidak bisa disimpan di perangkat ini.";
        }
      }
      setLocationState(loc);
      return null;
    },
    [canPersist]
  );

  const setMethod = useCallback(
    async (key: string): Promise<string | null> => {
      if (canPersist) {
        const res = await saveMethod(key);
        if (!res.ok) return res.error;
      }
      setMethodState(key);
      return null;
    },
    [canPersist]
  );

  const saveRemindersFn = useCallback(
    async (list: ReminderSetting[]): Promise<string | null> => {
      if (!canPersist) return "Masuk terlebih dahulu untuk menyimpan pengingat.";
      const res = await saveReminderSettings(list);
      if (!res.ok) return res.error;
      setReminders(list);
      return null;
    },
    [canPersist]
  );

  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return "unsupported" as const;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const value: PrayerContextValue = {
    now,
    todayKey,
    tomorrowKey,
    location,
    method,
    reminders,
    canPersist,
    schedule,
    retry,
    setLocation,
    setMethod,
    saveReminders: saveRemindersFn,
    notificationPermission: permission,
    requestNotificationPermission,
  };

  return <PrayerContext.Provider value={value}>{children}</PrayerContext.Provider>;
}
