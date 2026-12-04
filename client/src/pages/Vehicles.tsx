import { useCallback, useEffect, useState } from "react";
import { Search, SlidersHorizontal, CarFront } from "lucide-react";

import Navbar from "../components/Navbar";
import VehicleCard from "../components/VehicleCard";
import api from "../services/api";
import { useSocket } from "../context/SocketContext";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  fuelType: string;
  transmission: string;
  seats: number;
  rentPerDay: number | string;
  imageUrl?: string;
  location?: string;
  status: string;
}

interface Filters {
  search: string;
  fuelType: string;
  transmission: string;
  minPrice: string;
  maxPrice: string;
  sortBy: string;
  order: string;
}

const initialFilters: Filters = {
  search: "",
  fuelType: "",
  transmission: "",
  minPrice: "",
  maxPrice: "",
  sortBy: "createdAt",
  order: "desc",
};

function Vehicles() {
  const socket = useSocket();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<Filters>(initialFilters);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch vehicles with current filters and pagination
  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params: Record<string, string | number> = {
        page,
        limit: 9,
        sortBy: appliedFilters.sortBy,
        order: appliedFilters.order,
      };

      if (appliedFilters.search.trim()) {
        params.search = appliedFilters.search.trim();
      }

      if (appliedFilters.fuelType) {
        params.fuelType = appliedFilters.fuelType;
      }

      if (appliedFilters.transmission) {
        params.transmission = appliedFilters.transmission;
      }

      if (appliedFilters.minPrice) {
        params.minPrice = Number(appliedFilters.minPrice);
      }

      if (appliedFilters.maxPrice) {
        params.maxPrice = Number(appliedFilters.maxPrice);
      }

      const response = await api.get("/vehicles", { params });

      const payload = response.data;

      const list = Array.isArray(payload?.vehicles)
        ? payload.vehicles
        : [];

      setVehicles(list);

      const pages = Number(payload?.pagination?.totalPages ?? 1);

      setTotalPages(
        Number.isFinite(pages) && pages > 0 ? pages : 1
      );
    } catch (err) {
      console.error("Vehicle loading failed:", err);

      setVehicles([]);
      setError("Unable to load vehicles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  // Initial fetch and reload when filters or page change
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

  // Update individual filter
  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // Apply search and filters
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setPage(1);
    setAppliedFilters({ ...filters });
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-12">
        {/* Page heading */}
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">
            Our collection
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Find your perfect ride
          </h1>

          <p className="mt-3 text-slate-500">
            Explore our collection of vehicles and find the right car for
            your next journey.
          </p>
        </div>

        {/* Search and filters */}
        <form
          onSubmit={handleSearch}
          className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-blue-600" />

            <h2 className="font-semibold text-slate-900">
              Search and filters
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Search */}
            <div className="lg:col-span-3">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Search vehicles
              </label>

              <div className="flex rounded-xl border border-slate-200 focus-within:border-blue-500">
                <Search
                  className="ml-3 mt-3 text-slate-400"
                  size={19}
                />

                <input
                  value={filters.search}
                  onChange={(e) =>
                    updateFilter("search", e.target.value)
                  }
                  placeholder="Search by car make or model..."
                  className="w-full rounded-xl px-3 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Fuel type */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Fuel type
              </label>

              <select
                value={filters.fuelType}
                onChange={(e) =>
                  updateFilter("fuelType", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All fuel types</option>
                <option value="PETROL">Petrol</option>
                <option value="DIESEL">Diesel</option>
                <option value="ELECTRIC">Electric</option>
                <option value="HYBRID">Hybrid</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            {/* Transmission */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Transmission
              </label>

              <select
                value={filters.transmission}
                onChange={(e) =>
                  updateFilter("transmission", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All transmissions</option>
                <option value="MANUAL">Manual</option>
                <option value="AUTOMATIC">Automatic</option>
              </select>
            </div>

            {/* Sorting */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Sort by
              </label>

              <select
                value={`${filters.sortBy}-${filters.order}`}
                onChange={(e) => {
                  const [sortBy, order] = e.target.value.split("-");

                  setFilters((previous) => ({
                    ...previous,
                    sortBy,
                    order,
                  }));
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="createdAt-desc">Newest first</option>
                <option value="rentPerDay-asc">
                  Price: low to high
                </option>
                <option value="rentPerDay-desc">
                  Price: high to low
                </option>
                <option value="year-desc">Latest model year</option>
              </select>
            </div>

            {/* Minimum price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Minimum price (₹/day)
              </label>

              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) =>
                  updateFilter("minPrice", e.target.value)
                }
                placeholder="e.g. 1000"
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Maximum price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Maximum price (₹/day)
              </label>

              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) =>
                  updateFilter("maxPrice", e.target.value)
                }
                placeholder="e.g. 5000"
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Filter actions */}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Apply filters
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        </form>

        {/* Vehicle results heading */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            Available vehicles
          </h2>

          {!loading && (
            <span className="text-sm text-slate-500">
              {vehicles.length} vehicles on this page
            </span>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="py-20 text-center text-slate-500">
            Loading vehicles...
          </div>
        ) : error ? (
          /* Error state */
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
            {error}

            <button
              onClick={fetchVehicles}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : vehicles.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-slate-200 py-20 text-center">
            <CarFront
              className="mx-auto mb-4 text-slate-400"
              size={42}
            />

            <h3 className="text-lg font-semibold text-slate-900">
              No vehicles found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          /* Vehicle cards */
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-4">
            <button
              disabled={page <= 1}
              onClick={() =>
                setPage((previous) => previous - 1)
              }
              className="rounded-lg border border-slate-200 px-5 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() =>
                setPage((previous) => previous + 1)
              }
              className="rounded-lg border border-slate-200 px-5 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default Vehicles;