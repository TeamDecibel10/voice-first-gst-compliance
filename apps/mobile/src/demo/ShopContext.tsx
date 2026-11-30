import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { topUpShop } from "../../../../packages/demo-seed/src/index.ts";
import { todayIst } from "../../../../packages/gst-core/src/index.ts";
import type { ShopSnapshot } from "../../../../packages/demo-seed/src/types.ts";
import bundled from "./decibel.json";

const KEY = "gst-assist-demo-v1";

interface ShopContextValue {
  ready: boolean;
  shop: ShopSnapshot | null;
  startDemo: () => Promise<void>;
  startOwnShop: (shop: ShopSnapshot) => Promise<void>;
  resetDemo: () => Promise<void>;
  clearDemo: () => Promise<void>;
  replaceShop: (shop: ShopSnapshot) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

function freshShop(): ShopSnapshot {
  return topUpShop(bundled as ShopSnapshot, todayIst());
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [shop, setShop] = useState<ShopSnapshot | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as ShopSnapshot;
        setShop(saved.business.id === "own" ? saved : topUpShop(saved, todayIst()));
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const api = useMemo<ShopContextValue>(() => {
    const persist = (next: ShopSnapshot) => {
      setShop(next);
      void AsyncStorage.setItem(KEY, JSON.stringify(next));
    };
    return {
      ready,
      shop,
      startDemo: async () => persist(freshShop()),
      startOwnShop: async (next) => persist(next),
      resetDemo: async () => persist(freshShop()),
      clearDemo: async () => {
        setShop(null);
        await AsyncStorage.removeItem(KEY);
      },
      replaceShop: persist,
    };
  }, [ready, shop]);

  return <ShopContext.Provider value={api}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const value = useContext(ShopContext);
  if (!value) throw new Error("ShopProvider is missing");
  return value;
}
