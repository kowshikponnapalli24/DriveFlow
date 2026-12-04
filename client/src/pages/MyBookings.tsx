
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CarFront,
  MapPin,
  Clock,
  XCircle,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import Navbar from "../components/Navbar";
import ReviewForm from "../components/ReviewForm";
import api from "../services/api";
import { useSocket } from "../context/SocketContext";

interface BookingVehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  imageUrl?: string | null;
  location?: string | null;
  rentPerDay: number | string;
}

interface Booking {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number | string;
  status: string;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
  createdAt: string;
  vehicle: BookingVehicle;
}

type BookingFilter =
  | "ALL"
  | "PENDING"
  | "CONFIRMED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

const filters: BookingFilter[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
];

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
  ACTIVE: "bg-green-50 text-green-700 border-green-200",
  COMPLETED: "bg-slate-100 text-slate-700 border-slate-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

function MyBookings() {
  const socket = useSocket();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<BookingFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");

  // Fetch customer bookings
  const fetchBookings = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/bookings/my");
      const payload = response.data;

      const list = Array.isArray(payload?.bookings)
        ? payload.bookings
        : Array.isArray(payload?.data?.bookings)
          ? payload.data.bookings
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

      setBookings(list);
    } catch (err: unknown) {
      console.error("My bookings error:", err);

      const message =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(message || "Unable to load your bookings. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial bookings fetch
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

  // Cancel booking
  const handleCancel = async (booking: Booking) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel your booking for ${booking.vehicle.make} ${booking.vehicle.model}?`
    );

    if (!confirmed) return;

    try {
      setCancellingId(booking.id);
      setActionMessage("");
      setError("");

      await api.patch(`/bookings/${booking.id}/cancel`);

      setActionMessage("Your booking has been cancelled successfully.");

      await fetchBookings(true);
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(message || "Unable to cancel this booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  // Filter bookings
  const filteredBookings =
    filter === "ALL"
      ? bookings
      : bookings.filter((booking) => booking.status === filter);

  // Booking counts
  const counts = filters.reduce(
    (result, status) => {
      result[status] =
        status === "ALL"
          ? bookings.length
          : bookings.filter((booking) => booking.status === status).length;

      return result;
    },
    {} as Record<BookingFilter, number>
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Customer dashboard
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              My Bookings
            </h1>

            <p className="mt-2 text-slate-500">
              View and manage all your vehicle reservations.
            </p>
          </div>

          <button
            onClick={() => fetchBookings(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Booking summary */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <SummaryCard label="Total bookings" value={bookings.length} />
          <SummaryCard label="Pending" value={counts.PENDING} />
          <SummaryCard label="Confirmed" value={counts.CONFIRMED} />
          <SummaryCard label="Completed" value={counts.COMPLETED} />
        </div>

        {/* Booking history */}
        <div className="mt-9">
          <div className="flex items-center gap-2">
            <ClipboardList size={19} className="text-blue-600" />

            <h2 className="text-lg font-bold text-slate-900">
              Booking history
            </h2>
          </div>

          {/* Filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-3">
            {filters.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  filter === status
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {status === "ALL"
                  ? "All"
                  : status.charAt(0) + status.slice(1).toLowerCase()}

                <span className="ml-2 text-xs opacity-75">
                  {counts[status]}
                </span>
              </button>
            ))}
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>

              <button
                onClick={() => fetchBookings(true)}
                className="shrink-0 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Success message */}
          {actionMessage && (
            <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
              {actionMessage}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="py-24 text-center text-slate-500">
              <RefreshCw
                size={28}
                className="mx-auto mb-3 animate-spin text-blue-600"
              />

              Loading your bookings...
            </div>
          ) : filteredBookings.length === 0 ? (
            /* Empty state */
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 px-5 py-16 text-center">
              <CarFront
                size={42}
                className="mx-auto mb-4 text-slate-300"
              />

              <h3 className="text-lg font-bold text-slate-900">
                {filter === "ALL"
                  ? "No bookings yet"
                  : `No ${filter.toLowerCase()} bookings`}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {filter === "ALL"
                  ? "Explore our vehicles and book your next journey."
                  : "Your bookings with this status will appear here."}
              </p>

              {filter === "ALL" && (
                <Link
                  to="/vehicles"
                  className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Browse vehicles
                </Link>
              )}
            </div>
          ) : (
            /* Booking cards */
            <div className="mt-5 space-y-5">
              {filteredBookings.map((booking) => {
                const canCancel = ["PENDING", "CONFIRMED"].includes(
                  booking.status
                );

                const imageUrl =
                  booking.vehicle?.imageUrl ||
                  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600";

                return (
                  <article
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="flex flex-col lg:flex-row">
                      <div className="h-52 bg-slate-100 lg:h-auto lg:w-64 lg:shrink-0">
                        <img
                          src={imageUrl}
                          alt={`${booking.vehicle.make} ${booking.vehicle.model}`}
                          onError={(event) => {
                            event.currentTarget.src =
                              "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600";
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Booking ID
                            </p>

                            <p className="mt-1 break-all text-sm font-medium text-slate-600">
                              {booking.id}
                            </p>
                          </div>

                          <span
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[booking.status] ||
                              "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        <h3 className="mt-4 text-xl font-bold text-slate-900">
                          {booking.vehicle.make} {booking.vehicle.model}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {booking.vehicle.year} Model
                          {booking.vehicle.location
                            ? ` • ${booking.vehicle.location}`
                            : ""}
                        </p>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div className="flex items-start gap-3">
                            <CalendarDays
                              size={18}
                              className="mt-0.5 text-blue-600"
                            />

                            <div>
                              <p className="text-xs text-slate-400">
                                Rental period
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {formatDate(booking.startDate)}
                              </p>

                              <p className="text-sm text-slate-500">
                                to {formatDate(booking.endDate)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <MapPin
                              size={18}
                              className="mt-0.5 text-blue-600"
                            />

                            <div>
                              <p className="text-xs text-slate-400">
                                Pickup location
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {booking.pickupLocation || "Not specified"}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Drop-off:{" "}
                                {booking.dropoffLocation || "Not specified"}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-xs text-slate-400">
                              Total booking amount
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                              ₹{formatPrice(booking.totalPrice)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            {canCancel && (
                              <button
                                onClick={() => handleCancel(booking)}
                                disabled={cancellingId === booking.id}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                <XCircle size={16} />

                                {cancellingId === booking.id
                                  ? "Cancelling..."
                                  : "Cancel booking"}
                              </button>
                            )}

                            <Link
                              to={`/vehicles/${booking.vehicle.id}`}
                              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              View vehicle
                            </Link>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                          <Clock size={14} />

                          Booked on {formatDate(booking.createdAt)}
                        </div>

                        {/* Review form - only for completed bookings */}
                        {booking.status === "COMPLETED" && (
                          <ReviewForm
                            bookingId={booking.id}
                            onSubmitted={fetchBookings}
                          />
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default MyBookings;
