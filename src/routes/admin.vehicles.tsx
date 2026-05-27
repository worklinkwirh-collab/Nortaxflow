import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { db, useDB, type Vehicle } from "@/lib/data-store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/vehicles")({
  head: () => ({ meta: [{ title: "Vehicles — Admin" }] }),
  component: Vehicles,
});

const empty: Omit<Vehicle, "id"> = {
  stock: "", vin: "",
  brand: "", model: "", trim: "", year: 2024, bodyStyle: "Sedan",
  price: 0, mileage: 0,
  exteriorColor: "", interiorColor: "",
  drivetrain: "AWD", transmission: "8-Speed Automatic", engine: "", fuel: "Gasoline",
  location: "", image: "",
  features: [], dimensions: {}, fuelEconomy: {},
};

function Vehicles() {
  const { vehicles } = useDB();
  const [form, setForm] = useState(empty);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");

  async function handleUpload(file: File) {
    setUploadErr("");
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `vehicles/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from("vehicle-images").upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
      setForm((f) => ({ ...f, image: data.publicUrl }));
    } catch (e) {
      setUploadErr((e as Error).message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="p-5 sm:p-8 lg:p-10">
      <h1 className="text-2xl sm:text-3xl font-light">Vehicles</h1>
      <p className="text-sm text-muted-foreground mt-1">{vehicles.length} active listings across U.S. showrooms.</p>

      <div className="mt-6 sm:mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3">Stock</th>
                <th>Vehicle</th>
                <th>Year</th>
                <th>Mileage</th>
                <th>Location</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {vehicles.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-xs text-muted-foreground">No vehicles. Add one →</td></tr>
              )}
              {vehicles.map((v) => (
                <tr key={v.id} className="border-t border-border align-top">
                  <td className="p-3 font-mono text-xs text-primary">{v.stock}</td>
                  <td className="p-3">
                    <div>{v.brand} {v.model}</div>
                    <div className="text-xs text-muted-foreground">{v.trim} · {v.exteriorColor}</div>
                  </td>
                  <td className="p-3">{v.year}</td>
                  <td className="p-3">{v.mileage.toLocaleString()} mi</td>
                  <td className="p-3 text-xs">{v.location}</td>
                  <td className="p-3">${v.price.toLocaleString()}</td>
                  <td className="p-3"><button onClick={() => db.removeVehicle(v.id)} className="text-xs text-red-400 hover:underline">Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); db.addVehicle(form); setForm(empty); }}
          className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-2.5 h-fit"
        >
          <div className="text-sm font-medium">Add vehicle</div>
          <input required placeholder="Stock # (e.g. BDA-24007)" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="ai" />
          <input required placeholder="VIN" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} className="ai" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="ai" />
            <input required placeholder="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="ai" />
          </div>
          <input placeholder="Trim" value={form.trim} onChange={(e) => setForm({ ...form, trim: e.target.value })} className="ai" />
          <div className="grid grid-cols-2 gap-2">
            <input required type="number" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: +e.target.value })} className="ai" />
            <input placeholder="Body style" value={form.bodyStyle} onChange={(e) => setForm({ ...form, bodyStyle: e.target.value })} className="ai" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input required type="number" placeholder="Price (USD)" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} className="ai" />
            <input type="number" placeholder="Mileage" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: +e.target.value })} className="ai" />
          </div>
          <input placeholder="Exterior color" value={form.exteriorColor} onChange={(e) => setForm({ ...form, exteriorColor: e.target.value })} className="ai" />
          <input placeholder="Interior color" value={form.interiorColor} onChange={(e) => setForm({ ...form, interiorColor: e.target.value })} className="ai" />
          <div className="grid grid-cols-2 gap-2">
            <select value={form.drivetrain} onChange={(e) => setForm({ ...form, drivetrain: e.target.value as Vehicle["drivetrain"] })} className="ai">
              <option>AWD</option><option>RWD</option><option>FWD</option><option>4WD</option>
            </select>
            <select value={form.fuel} onChange={(e) => setForm({ ...form, fuel: e.target.value as Vehicle["fuel"] })} className="ai">
              <option>Gasoline</option><option>Diesel</option><option>Hybrid</option><option>Electric</option>
            </select>
          </div>
          <input placeholder="Transmission" value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className="ai" />
          <input placeholder="Engine" value={form.engine} onChange={(e) => setForm({ ...form, engine: e.target.value })} className="ai" />
          <input placeholder="Location (US city, state)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="ai" />
          <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="ai" />
          <div className="flex items-center gap-2 text-xs">
            <label className="cursor-pointer text-primary hover:underline">
              {uploading ? "Uploading…" : "Upload image"}
              <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
            </label>
            {form.image && <img src={form.image} alt="" className="h-10 w-14 object-cover rounded border border-border" />}
          </div>
          {uploadErr && <div className="text-xs text-red-400">{uploadErr}</div>}
          <button className="w-full rounded-md bg-primary py-2 text-primary-foreground text-sm font-medium">Add vehicle</button>
          <style>{`.ai{width:100%;background:var(--input);border:1px solid var(--border);color:var(--foreground);border-radius:6px;padding:8px 12px;outline:none;font-size:13px}.ai:focus{border-color:var(--primary)}`}</style>
        </form>
      </div>
    </div>
  );
}
