import { useCallback, useEffect, useState } from "react";
import { RefreshCw, CalendarDays, Search } from "lucide-react";
import api from "../../services/api";
import { useSocket } from "../../context/SocketContext";

interface AdminBooking {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number | string;
  status: string;
  createdAt: string;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
  user: { id: string; name: string; email: string };
  vehicle: { id: string; make: string; model: string; year: number };
}

const transitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function AdminBookings() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const socket = useSocket();

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/admin/all", {
        params: { page: 1, limit: 50 },
      });

      const payload = response.data;
      const list = Array.isArray(payload?.bookings)
        ? payload.bookings
        : Array.isArray(payload?.data?.bookings)
          ? payload.data.bookings
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

      setBookings(list);
    } catch (err) {
      console.error("Admin bookings error:", err);
      setError("Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial booking fetch
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Real-time booking updates
  useEffect(() => {
    if (!socket) return;

    socket.on("booking:created", fetchBookings);
    socket.on("booking:status-updated", fetchBookings);

    return () => {
      socket.off("booking:created", fetchBookings);
      socket.off("booking:status-updated", fetchBookings);
    };
  }, [socket, fetchBookings]);

  const updateStatus = async (
    booking: AdminBooking,
    status: string
  ) => {
    if (
      !window.confirm(
        `Change booking status from ${booking.status} to ${status}?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(booking.id);
      setError("");
      setMessage("");

      await api.patch(`/bookings/admin/${booking.id}/status`, { status });

      setMessage(`Booking status updated to ${status}.`);
      await fetchBookings();
    } catch (err: unknown) {
      const responseMessage =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(responseMessage || "Unable to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleBookings = bookings.filter((booking) => {
    const matchesStatus =
      statusFilter === "ALL" || booking.status === statusFilter;

    const query = search.toLowerCase();
    const matchesSearch =
      `${booking.user?.name || ""} ${booking.user?.email || ""} ${booking.vehicle?.make || ""} ${booking.vehicle?.model || ""} ${booking.id}`
        .toLowerCase()
        .includes(query);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Rental operations
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Booking management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review customer reservations and manage booking statuses.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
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

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, vehicle or booking ID"
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All statuses</option>
            {[
              "PENDING",
              "CONFIRMED",
              "ACTIVE",
              "COMPLETED",
              "CANCELLED",
              "REJECTED",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading bookings...
          </div>
        ) : visibleBookings.length === 0 ? (
          <div className="py-16 text-center">
            <CalendarDays
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />
            <p className="font-semibold text-slate-700">
              No bookings found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Rental period</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Update status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleBookings.map((booking) => {
                  const options = transitions[booking.status] || [];

                  return (
                    <tr key={booking.id} className="align-top">
                      <td className="px-5 py-5">
                        <p className="font-semibold text-slate-900">
                          {booking.user?.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {booking.user?.email}
                        </p>
                        <p className="mt-2 max-w-40 truncate text-xs text-slate-400">
                          {booking.id}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-slate-800">
                          {booking.vehicle?.make} {booking.vehicle?.model}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {booking.vehicle?.year}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-slate-600">
                        <p>{formatDate(booking.startDate)}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          to {formatDate(booking.endDate)}
                        </p>
                      </td>

                      <td className="px-5 py-5 font-semibold text-slate-800">
                        ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-5">
                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                          {booking.status}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        {options.length > 0 ? (
                          <select
                            disabled={updatingId === booking.id}
                            defaultValue=""
                            onChange={(e) => {
                              const nextStatus = e.target.value;
                              if (nextStatus) {
                                updateStatus(booking, nextStatus);
                                e.target.value = "";
                              }
                            }}
                            className="max-w-44 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            <option value="" disabled>
                              {updatingId === booking.id
                                ? "Updating..."
                                : "Choose action"}
                            </option>
                            {options.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No actions available
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminBookings;