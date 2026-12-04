
import { useEffect, useState } from "react";
import {
  CarFront,
  CalendarCheck,
  Users,
  IndianRupee,
  RefreshCw,
  Clock,
  CheckCircle2,
  PlayCircle,
  CheckCheck,
} from "lucide-react";
import api from "../../services/api";
import { useSocket } from "../../context/SocketContext";

interface DashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  totalBookings: number;
  totalCustomers: number;
  completedRevenue: number;
  bookingStatuses: {
    pending: number;
    confirmed: number;
    active: number;
    completed: number;
  };
  recentBookings: {
    id: string;
    status: string;
    totalPrice: number | string;
    createdAt: string;
    user: { name: string; email: string };
    vehicle: { make: string; model: string };
  }[];
}

const money = (value: number) =>
  `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const socket = useSocket();

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/stats");
      setStats(response.data?.stats ?? null);
    } catch (err) {
      console.error("Dashboard stats error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  // Initial dashboard data fetching
  useEffect(() => {
    fetchStats();
  }, []);

  // Real-time dashboard updates
  useEffect(() => {
    if (!socket) return;

    socket.on("booking:created", fetchStats);
    socket.on("booking:status-updated", fetchStats);
    socket.on("vehicles:updated", fetchStats);

    return () => {
      socket.off("booking:created", fetchStats);
      socket.off("booking:status-updated", fetchStats);
      socket.off("vehicles:updated", fetchStats);
    };
  }, [socket]);

  const cards = stats
    ? [
        {
          label: "Total vehicles",
          value: stats.totalVehicles,
          detail: `${stats.availableVehicles} currently available`,
          icon: CarFront,
        },
        {
          label: "Total bookings",
          value: stats.totalBookings,
          detail: `${stats.bookingStatuses.pending} pending approval`,
          icon: CalendarCheck,
        },
        {
          label: "Total customers",
          value: stats.totalCustomers,
          detail: "Registered customer accounts",
          icon: Users,
        },
        {
          label: "Completed revenue",
          value: money(stats.completedRevenue),
          detail: "From completed bookings",
          icon: IndianRupee,
        },
      ]
    : [];

  const statusCards = stats
    ? [
        {
          label: "Pending",
          value: stats.bookingStatuses.pending,
          icon: Clock,
        },
        {
          label: "Confirmed",
          value: stats.bookingStatuses.confirmed,
          icon: CheckCircle2,
        },
        {
          label: "Active",
          value: stats.bookingStatuses.active,
          icon: PlayCircle,
        },
        {
          label: "Completed",
          value: stats.bookingStatuses.completed,
          icon: CheckCheck,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Overview
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor your DriveFlow rental operations.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            onClick={fetchStats}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center text-slate-500">
          <RefreshCw
            size={25}
            className="mx-auto mb-3 animate-spin text-blue-600"
          />
          Loading dashboard...
        </div>
      ) : stats ? (
        <>
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, detail, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {label}
                  </p>
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-5 text-2xl font-bold text-slate-900">
                  {value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {detail}
                </p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Booking overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current booking distribution by status.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statusCards.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-5"
                >
                  <div className="flex items-center gap-2 text-slate-500">
                    <Icon size={18} />
                    <span className="text-sm">{label}</span>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Recent bookings
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                The five latest booking requests.
              </p>
            </div>

            {stats.recentBookings.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No bookings available yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Vehicle</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {stats.recentBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {booking.user.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {booking.user.email}
                          </p>
                        </td>

                        <td className="px-6 py-4 font-medium text-slate-700">
                          {booking.vehicle.make} {booking.vehicle.model}
                        </td>

                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {money(Number(booking.totalPrice))}
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

export default AdminDashboard;
