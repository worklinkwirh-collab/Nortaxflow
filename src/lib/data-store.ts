// Mock shared data layer (localStorage). Replace with real backend later.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type VehicleDimensions = Partial<{
  length: string; width: string; height: string; wheelbase: string;
  cargo: string; seating: number; curb_weight: string; towing: string;
  bed_length: string; payload: string;
}>;
export type FuelEconomy = Partial<{
  city: number; highway: number; combined: number; unit: string; range_mi: number;
}>;

export type Vehicle = {
  id: string;
  stock: string;
  vin: string;
  brand: string;
  model: string;
  trim: string;
  year: number;
  bodyStyle: string;
  price: number;
  priceMin?: number;
  priceMax?: number;
  mileage: number;
  exteriorColor: string;
  interiorColor: string;
  drivetrain: "AWD" | "RWD" | "FWD" | "4WD";
  transmission: string;
  engine: string;
  fuel: "Gasoline" | "Diesel" | "Hybrid" | "Electric";
  location: string;
  image: string;
  features: string[];
  dimensions: VehicleDimensions;
  fuelEconomy: FuelEconomy;
  horsepower?: number;
  torque?: string;
  topSpeed?: string;
  acceleration?: string;
  description?: string;
};

export type ShipmentStage =
  | "requested" | "approved" | "processing" | "in_transit" | "customs" | "delivered" | "rejected";

export type ShipmentUpdate = { stage: ShipmentStage; ts: number; note?: string };

export type Shipment = {
  id: string;
  trackingNumber: string;
  vehicleId?: string;
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  stage: ShipmentStage;
  createdAt: number;
  updates: ShipmentUpdate[];
};

export type Message = {
  id: string;
  source: "bestdealsautos" | "safertrips" | "maersk";
  kind: "contact" | "inquiry" | "lead";
  name: string;
  email: string;
  body: string;
  vehicleId?: string;
  createdAt: number;
  read?: boolean;
};

export type ChatMessage = { from: "user" | "agent"; text: string; ts: number };
export type ChatThread = {
  id: string;
  source: "bestdealsautos" | "safertrips" | "maersk" | "portal";
  name: string;
  email: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  unread: number;
};

export type DBState = {
  vehicles: Vehicle[];
  shipments: Shipment[];
  messages: Message[];
  chats: ChatThread[];
  loading: boolean;
};

const empty: DBState = { vehicles: [], shipments: [], messages: [], chats: [], loading: true };

// ============================================================
// Row mappers (snake_case ↔ camelCase)
// ============================================================
type VehicleRow = {
  id: string; stock: string; vin: string; brand: string; model: string; trim: string | null;
  year: number; body_style: string | null; price: number | string; mileage: number;
  exterior_color: string | null; interior_color: string | null;
  drivetrain: string | null; transmission: string | null; engine: string | null; fuel: string | null;
  location: string | null; image: string | null;
  features: string[] | null; dimensions: VehicleDimensions | null; fuel_economy: FuelEconomy | null;
  price_min: number | string | null; price_max: number | string | null;
  horsepower: number | null; torque: string | null; top_speed: string | null;
  acceleration: string | null; description: string | null;
};
function mapVehicle(r: VehicleRow): Vehicle {
  return {
    id: r.id, stock: r.stock, vin: r.vin, brand: r.brand, model: r.model, trim: r.trim ?? "",
    year: r.year, bodyStyle: r.body_style ?? "", price: Number(r.price), mileage: r.mileage,
    priceMin: r.price_min != null ? Number(r.price_min) : undefined,
    priceMax: r.price_max != null ? Number(r.price_max) : undefined,
    exteriorColor: r.exterior_color ?? "", interiorColor: r.interior_color ?? "",
    drivetrain: (r.drivetrain ?? "AWD") as Vehicle["drivetrain"],
    transmission: r.transmission ?? "", engine: r.engine ?? "",
    fuel: (r.fuel ?? "Gasoline") as Vehicle["fuel"],
    location: r.location ?? "", image: r.image ?? "",
    features: r.features ?? [],
    dimensions: r.dimensions ?? {},
    fuelEconomy: r.fuel_economy ?? {},
    horsepower: r.horsepower ?? undefined,
    torque: r.torque ?? undefined,
    topSpeed: r.top_speed ?? undefined,
    acceleration: r.acceleration ?? undefined,
    description: r.description ?? undefined,
  };
}

type ShipmentRow = {
  id: string; tracking_number: string; vehicle_id: string | null;
  customer_name: string; customer_email: string; origin: string; destination: string;
  stage: ShipmentStage; created_at: string;
};
type ShipmentUpdateRow = {
  id: string; shipment_id: string; stage: ShipmentStage; note: string | null; created_at: string;
};
function mapShipment(r: ShipmentRow, updates: ShipmentUpdateRow[]): Shipment {
  return {
    id: r.id, trackingNumber: r.tracking_number, vehicleId: r.vehicle_id ?? undefined,
    customerName: r.customer_name, customerEmail: r.customer_email,
    origin: r.origin, destination: r.destination, stage: r.stage,
    createdAt: new Date(r.created_at).getTime(),
    updates: updates.map((u) => ({ stage: u.stage, ts: new Date(u.created_at).getTime(), note: u.note ?? undefined })),
  };
}

type MessageRow = {
  id: string; source: Message["source"]; kind: Message["kind"];
  name: string; email: string; body: string;
  vehicle_id: string | null; read: boolean; created_at: string;
};
function mapMessage(r: MessageRow): Message {
  return {
    id: r.id, source: r.source, kind: r.kind, name: r.name, email: r.email, body: r.body,
    vehicleId: r.vehicle_id ?? undefined, createdAt: new Date(r.created_at).getTime(), read: r.read,
  };
}

type ChatThreadRow = {
  id: string; source: ChatThread["source"]; name: string; email: string;
  unread: number; created_at: string; updated_at: string;
};
type ChatMessageRow = { id: string; thread_id: string; from_role: "user" | "agent"; text: string; created_at: string };
function mapThread(r: ChatThreadRow, msgs: ChatMessageRow[]): ChatThread {
  return {
    id: r.id, source: r.source, name: r.name, email: r.email, unread: r.unread,
    createdAt: new Date(r.created_at).getTime(), updatedAt: new Date(r.updated_at).getTime(),
    messages: msgs.map((m) => ({ from: m.from_role, text: m.text, ts: new Date(m.created_at).getTime() })),
  };
}

// ============================================================
// Mutations (db.*)
// ============================================================
export const db = {
  async addShipment(s: {
    vehicleId?: string; customerName: string; customerEmail: string; origin: string; destination: string;
  }): Promise<Shipment> {
    const trackingNumber = "ST" + Math.random().toString(36).slice(2, 10).toUpperCase();
    const { data, error } = await supabase.from("shipments").insert({
      tracking_number: trackingNumber,
      vehicle_id: s.vehicleId || null,
      customer_name: s.customerName,
      customer_email: s.customerEmail,
      origin: s.origin,
      destination: s.destination,
    }).select().single();
    if (error || !data) throw new Error(error?.message ?? "Could not create shipment");
    return mapShipment(data as ShipmentRow, []);
  },

  async updateShipmentStage(id: string, stage: ShipmentStage, note?: string) {
    const { error } = await supabase.from("shipments").update({ stage }).eq("id", id);
    if (error) return;
    if (note) {
      await supabase.from("shipment_updates").insert({ shipment_id: id, stage, note });
    }
  },

  async addMessage(m: Omit<Message, "id" | "createdAt" | "read">) {
    await supabase.from("messages").insert({
      source: m.source, kind: m.kind, name: m.name, email: m.email, body: m.body,
      vehicle_id: m.vehicleId || null,
    });
  },

  async markMessageRead(id: string) {
    await supabase.from("messages").update({ read: true }).eq("id", id);
  },

  async addVehicle(v: Omit<Vehicle, "id">) {
    await supabase.from("vehicles").insert({
      stock: v.stock, vin: v.vin, brand: v.brand, model: v.model, trim: v.trim,
      year: v.year, body_style: v.bodyStyle, price: v.price, mileage: v.mileage,
      exterior_color: v.exteriorColor, interior_color: v.interiorColor,
      drivetrain: v.drivetrain, transmission: v.transmission, engine: v.engine, fuel: v.fuel,
      location: v.location, image: v.image,
      features: v.features ?? [],
      dimensions: v.dimensions ?? {},
      fuel_economy: v.fuelEconomy ?? {},
      price_min: v.priceMin ?? null, price_max: v.priceMax ?? null,
      horsepower: v.horsepower ?? null, torque: v.torque ?? null,
      top_speed: v.topSpeed ?? null, acceleration: v.acceleration ?? null,
      description: v.description ?? null,
    });
  },

  async updateVehicle(id: string, patch: Partial<Vehicle>) {
    const row: Record<string, unknown> = {};
    if (patch.stock !== undefined) row.stock = patch.stock;
    if (patch.vin !== undefined) row.vin = patch.vin;
    if (patch.brand !== undefined) row.brand = patch.brand;
    if (patch.model !== undefined) row.model = patch.model;
    if (patch.trim !== undefined) row.trim = patch.trim;
    if (patch.year !== undefined) row.year = patch.year;
    if (patch.bodyStyle !== undefined) row.body_style = patch.bodyStyle;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.priceMin !== undefined) row.price_min = patch.priceMin;
    if (patch.priceMax !== undefined) row.price_max = patch.priceMax;
    if (patch.mileage !== undefined) row.mileage = patch.mileage;
    if (patch.exteriorColor !== undefined) row.exterior_color = patch.exteriorColor;
    if (patch.interiorColor !== undefined) row.interior_color = patch.interiorColor;
    if (patch.drivetrain !== undefined) row.drivetrain = patch.drivetrain;
    if (patch.transmission !== undefined) row.transmission = patch.transmission;
    if (patch.engine !== undefined) row.engine = patch.engine;
    if (patch.fuel !== undefined) row.fuel = patch.fuel;
    if (patch.location !== undefined) row.location = patch.location;
    if (patch.image !== undefined) row.image = patch.image;
    if (patch.features !== undefined) row.features = patch.features;
    if (patch.dimensions !== undefined) row.dimensions = patch.dimensions;
    if (patch.fuelEconomy !== undefined) row.fuel_economy = patch.fuelEconomy;
    if (patch.horsepower !== undefined) row.horsepower = patch.horsepower;
    if (patch.torque !== undefined) row.torque = patch.torque;
    if (patch.topSpeed !== undefined) row.top_speed = patch.topSpeed;
    if (patch.acceleration !== undefined) row.acceleration = patch.acceleration;
    if (patch.description !== undefined) row.description = patch.description;
    await supabase.from("vehicles").update(row as never).eq("id", id);
  },

  async removeVehicle(id: string) {
    await supabase.from("vehicles").delete().eq("id", id);
  },

  async findByTracking(tn: string): Promise<Shipment | null> {
    // Public RPC: shipments table is staff-read-only; this lookup is gated by knowing the tracking #.
    const { data, error } = await supabase.rpc("get_shipment_by_tracking", { _tn: tn.trim() });
    if (error || !data) return null;
    const r = data as {
      id: string; tracking_number: string; vehicle_id: string | null;
      customer_name: string; customer_email: string; origin: string; destination: string;
      stage: ShipmentStage; created_at: string;
      updates: { stage: ShipmentStage; note: string | null; created_at: string }[];
    };
    return mapShipment(
      {
        id: r.id, tracking_number: r.tracking_number, vehicle_id: r.vehicle_id,
        customer_name: r.customer_name, customer_email: r.customer_email,
        origin: r.origin, destination: r.destination, stage: r.stage, created_at: r.created_at,
      },
      (r.updates ?? []).map((u, i) => ({
        id: String(i), shipment_id: r.id, stage: u.stage, note: u.note, created_at: u.created_at,
      })),
    );
  },

  async startChat(source: ChatThread["source"], name: string, email: string, text: string): Promise<ChatThread> {
    const { data: thread, error } = await supabase.from("chat_threads")
      .insert({ source, name, email, unread: 1 })
      .select().single();
    if (error || !thread) throw new Error(error?.message ?? "Could not start chat");
    // Use RPC so the user can append the first message even though chat_messages is staff-read.
    const { error: msgErr } = await supabase.rpc("append_user_chat_message", {
      _thread_id: thread.id, _text: text,
    });
    if (msgErr) throw new Error(msgErr.message);
    const t = mapThread(thread as ChatThreadRow, []);
    t.messages = [{ from: "user", text, ts: Date.now() }];
    return t;
  },

  async appendChat(id: string, msg: ChatMessage) {
    if (msg.from === "user") {
      // Public path goes through the SECURITY DEFINER RPC (handles unread + updated_at).
      await supabase.rpc("append_user_chat_message", { _thread_id: id, _text: msg.text });
    } else {
      // Staff path — agent reply, requires authenticated staff session.
      await supabase.from("chat_messages").insert({ thread_id: id, from_role: msg.from, text: msg.text });
      await supabase.from("chat_threads").update({ unread: 0, updated_at: new Date().toISOString() }).eq("id", id);
    }
  },

  async markChatRead(id: string) {
    await supabase.from("chat_threads").update({ unread: 0 }).eq("id", id);
  },

  async getThread(id: string): Promise<ChatThread | null> {
    // Public RPC: chat_threads/messages are staff-read-only; the thread uuid is the capability.
    const { data, error } = await supabase.rpc("get_chat_thread", { _id: id });
    if (error || !data) return null;
    const r = data as ChatThreadRow & { messages: ChatMessageRow[] };
    return mapThread(r, r.messages ?? []);
  },
};

// ============================================================
// useDB() — full state hydrated from cloud, refreshed on realtime events
// ============================================================
export function useDB(): DBState {
  const [state, setState] = useState<DBState>(empty);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      const [vehiclesRes, shipmentsRes, updatesRes, messagesRes, threadsRes, chatMsgsRes] = await Promise.all([
        supabase.from("vehicles").select("*").order("created_at", { ascending: false }),
        supabase.from("shipments").select("*").order("created_at", { ascending: false }),
        supabase.from("shipment_updates").select("*").order("created_at", { ascending: true }),
        supabase.from("messages").select("*").order("created_at", { ascending: false }),
        supabase.from("chat_threads").select("*").order("updated_at", { ascending: false }),
        supabase.from("chat_messages").select("*").order("created_at", { ascending: true }),
      ]);

      if (!active) return;

      const updatesByShipment = new Map<string, ShipmentUpdateRow[]>();
      ((updatesRes.data ?? []) as ShipmentUpdateRow[]).forEach((u) => {
        const list = updatesByShipment.get(u.shipment_id) ?? [];
        list.push(u);
        updatesByShipment.set(u.shipment_id, list);
      });

      const msgsByThread = new Map<string, ChatMessageRow[]>();
      ((chatMsgsRes.data ?? []) as ChatMessageRow[]).forEach((m) => {
        const list = msgsByThread.get(m.thread_id) ?? [];
        list.push(m);
        msgsByThread.set(m.thread_id, list);
      });

      setState({
        vehicles: ((vehiclesRes.data ?? []) as VehicleRow[]).map(mapVehicle),
        shipments: ((shipmentsRes.data ?? []) as ShipmentRow[]).map((s) => mapShipment(s, updatesByShipment.get(s.id) ?? [])),
        messages: ((messagesRes.data ?? []) as MessageRow[]).map(mapMessage),
        chats: ((threadsRes.data ?? []) as ChatThreadRow[]).map((t) => mapThread(t, msgsByThread.get(t.id) ?? [])),
        loading: false,
      });
    }

    loadAll();

    // Refresh on any change to the underlying tables — coarse but simple.
    const channel = supabase
      .channel("platform-db")
      .on("postgres_changes", { event: "*", schema: "public", table: "vehicles" }, loadAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, loadAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "shipment_updates" }, loadAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, loadAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_threads" }, loadAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, loadAll)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return state;
}
