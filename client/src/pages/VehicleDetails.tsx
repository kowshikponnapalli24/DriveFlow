
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Fuel,
  Settings2,
  CarFront,
  ShieldCheck,
} from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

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
  description?: string | null;
  imageUrl?: string | null;
  status: string;
  location?: string | null;
}

interface Review {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  user: {
    name: string;
  };
}

const getTomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // Review state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  // Fetch vehicle details
  useEffect(() => {
    let cancelled = false;

    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/vehicles/${id}`);

        const payload = response.data;
        const result = payload?.vehicle ?? payload?.data ?? payload;

        if (!cancelled) {
          if (result && typeof result.id === "string") {
            setVehicle(result);
          } else {
            setError("Vehicle details could not be found.");
          }
        }
      } catch (err) {
        console.error("Vehicle details error:", err);

        if (!cancelled) {
          setError("Unable to load vehicle details. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchVehicle();
    } else {
      setError("Invalid vehicle ID.");
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Fetch vehicle reviews
  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      if (!id) {
        setReviews([]);
        setAverageRating(0);
        setTotalReviews(0);
        return;
      }

      try {
        const response = await api.get(`/reviews/vehicles/${id}`);

        if (!cancelled) {
          setReviews(response.data.reviews ?? []);
          setAverageRating(response.data.averageRating ?? 0);
          setTotalReviews(response.data.totalReviews ?? 0);
        }
      } catch (error) {
        console.error("Unable to fetch reviews:", error);

        if (!cancelled) {
          setReviews([]);
          setAverageRating(0);
          setTotalReviews(0);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Calculate rental price
  const dailyPrice = Number(vehicle?.rentPerDay ?? 0);

  const rentalDays =
    startDate && endDate
      ? Math.ceil(
          (new Date(`${endDate}T00:00:00`).getTime() -
            new Date(`${startDate}T00:00:00`).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice =
    rentalDays > 0 ? rentalDays * dailyPrice : 0;

  // Handle vehicle booking
  const handleBooking = async () => {
    setBookingError("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "CUSTOMER") {
      setBookingError("Only customer accounts can book vehicles.");
      return;
    }

    if (!vehicle) {
      setBookingError("Vehicle details are unavailable.");
      return;
    }

    if (vehicle.status !== "AVAILABLE") {
      setBookingError("This vehicle is currently unavailable.");
      return;
    }

    if (!startDate || !endDate) {
      setBookingError("Please select pickup and drop-off dates.");
      return;
    }

    if (rentalDays <= 0) {
      setBookingError("Drop-off date must be after pickup date.");
      return;
    }

    if (new Date(`${startDate}T00:00:00`) <= new Date()) {
      setBookingError("Please select a future pickup date.");
      return;
    }

    try {
      setBookingLoading(true);

      await api.post("/bookings", {
        vehicleId: vehicle.id,

        // Use local noon to avoid UTC midnight date rollover.
        startDate: new Date(`${startDate}T12:00:00`).toISOString(),
        endDate: new Date(`${endDate}T12:00:00`).toISOString(),

        pickupLocation: pickupLocation.trim() || undefined,
        dropoffLocation: dropoffLocation.trim() || undefined,
      });

      navigate("/my-bookings");
    } catch (err: unknown) {
      console.error("Booking failed:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setBookingError(
        message || "Unable to create booking. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="py-32 text-center text-slate-500">
          Loading vehicle details...
        </div>
      </div>
    );
  }

  // Error state
  if (error || !vehicle) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />

        <div className="mx-auto max-w-3xl px-5 py-32 text-center">
          <CarFront
            className="mx-auto mb-4 text-slate-400"
            size={48}
          />

          <h2 className="text-2xl font-bold text-slate-900">
            Vehicle not found
          </h2>

          <p className="mt-3 text-slate-500">
            {error || "This vehicle is unavailable."}
          </p>

          <button
            onClick={() => navigate("/vehicles")}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Browse vehicles
          </button>
        </div>
      </div>
    );
  }

  const imageUrl =
    vehicle.imageUrl ||
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200";

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-10">
        {/* Back button */}
        <button
          onClick={() => navigate("/vehicles")}
          className="mb-7 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to vehicles
        </button>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Vehicle information */}
          <section className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img
                src={imageUrl}
                alt={`${vehicle.make} ${vehicle.model}`}
                onError={(event) => {
                  event.currentTarget.src =
                    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200";
                }}
                className="h-[280px] w-full object-cover sm:h-[420px]"
              />
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                    {vehicle.year} Model
                  </p>

                  <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
                    {vehicle.make} {vehicle.model}
                  </h1>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={17} />
                    {vehicle.location || "Location not specified"}
                  </div>
                </div>

                <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                  {vehicle.status}
                </span>
              </div>

              {/* Specifications */}
              <div className="mt-8">
                <h2 className="text-xl font-bold text-slate-900">
                  Vehicle specifications
                </h2>

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Specification
                    icon={<Users size={20} />}
                    label="Seats"
                    value={`${vehicle.seats} People`}
                  />

                  <Specification
                    icon={<Fuel size={20} />}
                    label="Fuel"
                    value={vehicle.fuelType}
                  />

                  <Specification
                    icon={<Settings2 size={20} />}
                    label="Transmission"
                    value={vehicle.transmission}
                  />

                  <Specification
                    icon={<CarFront size={20} />}
                    label="Registration"
                    value={vehicle.registrationNo}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mt-9 border-t border-slate-200 pt-7">
                <h2 className="text-xl font-bold text-slate-900">
                  About this vehicle
                </h2>

                <p className="mt-3 leading-7 text-slate-600">
                  {vehicle.description ||
                    `Rent the ${vehicle.make} ${vehicle.model} for your next journey. This ${vehicle.year} model offers ${vehicle.seats} seats, ${vehicle.fuelType.toLowerCase()} fuel, and ${vehicle.transmission.toLowerCase()} transmission.`}
                </p>
              </div>
            </div>

            {/* Customer reviews */}
            <section className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Customer reviews
              </h2>

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xl text-amber-500">★</span>

                <span className="font-bold text-slate-900">
                  {averageRating.toFixed(1)}
                </span>

                <span className="text-sm text-slate-500">
                  ({totalReviews} reviews)
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No reviews yet. Be the first to review this vehicle.
                  </p>
                ) : (
                  reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-slate-800">
                          {review.user?.name || "Customer"}
                        </p>

                        <span className="whitespace-nowrap text-amber-500">
                          {"★".repeat(review.rating)}
                          <span className="text-slate-300">
                            {"★".repeat(5 - review.rating)}
                          </span>
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-slate-600">
                        {review.comment || "No written comment."}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </section>

          {/* Booking section */}
          <aside>
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Rental price
              </p>

              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">
                  ₹{dailyPrice.toLocaleString("en-IN")}
                </span>

                <span className="text-sm text-slate-500">
                  / day
                </span>
              </div>

              <div className="my-6 border-t border-slate-200" />

              <h2 className="text-xl font-bold text-slate-900">
                Book this vehicle
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Choose your rental dates to calculate the total price.
              </p>

              <div className="mt-6 space-y-4">
                {/* Pickup date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Pickup date
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-200 px-3">
                    <CalendarDays size={18} className="text-slate-400" />

                    <input
                      type="date"
                      min={getTomorrow()}
                      value={startDate}
                      onChange={(event) => {
                        setStartDate(event.target.value);

                        if (
                          endDate &&
                          event.target.value >= endDate
                        ) {
                          setEndDate("");
                        }
                      }}
                      className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                    />
                  </div>
                </div>

                {/* Drop-off date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Drop-off date
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-200 px-3">
                    <CalendarDays size={18} className="text-slate-400" />

                    <input
                      type="date"
                      min={startDate || getTomorrow()}
                      value={endDate}
                      onChange={(event) =>
                        setEndDate(event.target.value)
                      }
                      className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                    />
                  </div>
                </div>

                {/* Pickup location */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Pickup location (optional)
                  </label>

                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={(event) =>
                      setPickupLocation(event.target.value)
                    }
                    placeholder="Enter pickup location"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                {/* Drop-off location */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Drop-off location (optional)
                  </label>

                  <input
                    type="text"
                    value={dropoffLocation}
                    onChange={(event) =>
                      setDropoffLocation(event.target.value)
                    }
                    placeholder="Enter drop-off location"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Price calculation */}
              {rentalDays > 0 && (
                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>
                      ₹{dailyPrice.toLocaleString("en-IN")} × {rentalDays} days
                    </span>

                    <span>
                      ₹{totalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-bold text-slate-900">
                    <span>Estimated total</span>

                    <span>
                      ₹{totalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              )}

              {/* Booking error */}
              {bookingError && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {bookingError}
                </p>
              )}

              {/* Book button */}
              <button
                onClick={handleBooking}
                disabled={
                  bookingLoading ||
                  vehicle.status !== "AVAILABLE"
                }
                className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {bookingLoading
                  ? "Processing..."
                  : vehicle.status !== "AVAILABLE"
                    ? "Vehicle unavailable"
                    : user
                      ? "Book Now"
                      : "Login to Book"}
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={16} className="text-green-600" />
                Secure booking through DriveFlow
              </div>

              <p className="mt-3 text-center text-xs text-slate-400">
                Your booking will be submitted for confirmation.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

// Reusable vehicle specification component
function Specification({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="text-blue-600">{icon}</div>

      <p className="mt-3 text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default VehicleDetails;
