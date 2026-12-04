
import { useCallback, useEffect, useState } from "react";
import {
  CarFront,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from "lucide-react";
import api from "../../services/api";
import { useSocket } from "../../context/SocketContext";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  registrationNo: string;
  fuelType: string;
  transmission: string;
  seats: number;
  rentPerDay: number | string;
  status: string;
  isActive: boolean;
  location?: string | null;
}

interface VehicleForm {
  make: string;
  model: string;
  year: string;
  registrationNo: string;
  fuelType: string;
  transmission: string;
  seats: string;
  rentPerDay: string;
  location: string;
  description: string;
}

const emptyForm: VehicleForm = {
  make: "",
  model: "",
  year: "2026",
  registrationNo: "",
  fuelType: "PETROL",
  transmission: "MANUAL",
  seats: "5",
  rentPerDay: "",
  location: "",
  description: "",
};

function AdminVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VehicleForm>(emptyForm);

  const socket = useSocket();

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/vehicles/admin/all", {
        params: { limit: 50 },
      });

      const payload = response.data;

      const list = Array.isArray(payload?.vehicles)
        ? payload.vehicles
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      // Only active vehicles should appear in admin inventory.
      const activeVehicles = list.filter(
        (vehicle: Vehicle) => vehicle.isActive === true
      );

      setVehicles(activeVehicles);
    } catch (err) {
      console.error("Admin vehicles error:", err);
      setError("Unable to load vehicle inventory.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial vehicle fetching
  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  // Real-time vehicle inventory updates
  useEffect(() => {
    if (!socket) return;

    socket.on("vehicles:updated", fetchVehicles);

    return () => {
      socket.off("vehicles:updated", fetchVehicles);
    };
  }, [socket, fetchVehicles]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (vehicle: Vehicle) => {
    if (!vehicle.isActive) return;

    setEditingId(vehicle.id);

    setForm({
      make: vehicle.make,
      model: vehicle.model,
      year: String(vehicle.year),
      registrationNo: vehicle.registrationNo,
      fuelType: vehicle.fuelType,
      transmission: vehicle.transmission,
      seats: String(vehicle.seats),
      rentPerDay: String(vehicle.rentPerDay),
      location: vehicle.location || "",
      description: "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const updateField = (
    field: keyof VehicleForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      make: form.make.trim(),
      model: form.model.trim(),
      year: Number(form.year),
      registrationNo: form.registrationNo.trim().toUpperCase(),
      fuelType: form.fuelType,
      transmission: form.transmission,
      seats: Number(form.seats),
      rentPerDay: Number(form.rentPerDay),
      location: form.location.trim() || undefined,
      description: form.description.trim() || undefined,
    };

    try {
      if (editingId) {
        await api.patch(`/vehicles/${editingId}`, payload);
        setMessage("Vehicle updated successfully.");
      } else {
        await api.post("/vehicles", payload);
        setMessage("Vehicle added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchVehicles();
    } catch (err: unknown) {
      const responseMessage =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(responseMessage || "Unable to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    if (!vehicle.isActive) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove ${vehicle.make} ${vehicle.model} from the active inventory?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/vehicles/${vehicle.id}`);

      // Remove immediately from the current inventory.
      setVehicles((current) =>
        current.filter((item) => item.id !== vehicle.id)
      );

      setMessage("Vehicle removed from active inventory.");

      await fetchVehicles();
    } catch (err: unknown) {
      const responseMessage =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(responseMessage || "Unable to remove vehicle.");
    }
  };

  const visibleVehicles = vehicles.filter((vehicle) =>
    `${vehicle.make} ${vehicle.model} ${vehicle.registrationNo} ${
      vehicle.location || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500";

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Fleet operations
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Vehicle inventory
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage the vehicles available on DriveFlow.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add vehicle
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit vehicle" : "Add a new vehicle"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the vehicle details below.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium text-slate-700">
                Make
                <input
                  required
                  value={form.make}
                  onChange={(e) => updateField("make", e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Hyundai"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Model
                <input
                  required
                  value={form.model}
                  onChange={(e) => updateField("model", e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Creta"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Year
                <input
                  required
                  type="number"
                  min="2000"
                  max="2035"
                  value={form.year}
                  onChange={(e) => updateField("year", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Registration number
                <input
                  required
                  value={form.registrationNo}
                  onChange={(e) =>
                    updateField("registrationNo", e.target.value)
                  }
                  className={inputClass}
                  placeholder="AP01AB1234"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Fuel type
                <select
                  value={form.fuelType}
                  onChange={(e) => updateField("fuelType", e.target.value)}
                  className={inputClass}
                >
                  {["PETROL", "DIESEL", "ELECTRIC", "HYBRID", "CNG"].map(
                    (value) => (
                      <option key={value}>{value}</option>
                    )
                  )}
                </select>
              </label>

              <label className="text-sm font-medium text-slate-700">
                Transmission
                <select
                  value={form.transmission}
                  onChange={(e) =>
                    updateField("transmission", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="MANUAL">MANUAL</option>
                  <option value="AUTOMATIC">AUTOMATIC</option>
                </select>
              </label>

              <label className="text-sm font-medium text-slate-700">
                Seats
                <input
                  required
                  type="number"
                  min="2"
                  max="20"
                  value={form.seats}
                  onChange={(e) => updateField("seats", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Rent per day (₹)
                <input
                  required
                  type="number"
                  min="1"
                  value={form.rentPerDay}
                  onChange={(e) =>
                    updateField("rentPerDay", e.target.value)
                  }
                  className={inputClass}
                  placeholder="1500"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Location
                <input
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className={inputClass}
                  placeholder="Vijayawada"
                />
              </label>

              <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Vehicle description"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Create vehicle"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Active vehicles
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {vehicles.length} active inventory records
            </p>
          </div>

          <div className="flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vehicles..."
              className="min-w-0 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            />

            <button
              onClick={fetchVehicles}
              className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh vehicles"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading vehicle inventory...
          </div>
        ) : visibleVehicles.length === 0 ? (
          <div className="py-16 text-center">
            <CarFront
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-700">
              No vehicles found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Registration</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Rent / day</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleVehicles.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {vehicle.make} {vehicle.model}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {vehicle.year} • {vehicle.fuelType} •{" "}
                        {vehicle.transmission}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {vehicle.registrationNo}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {vehicle.location || "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      ₹
                      {Number(vehicle.rentPerDay).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          vehicle.status === "AVAILABLE"
                            ? "bg-green-50 text-green-700"
                            : vehicle.status === "BOOKED"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {vehicle.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(vehicle)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                          aria-label="Edit vehicle"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(vehicle)}
                          className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                          aria-label="Delete vehicle"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminVehicles;
