
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Clock,
  Headphones,
  ArrowRight,
} from "lucide-react";

import Navbar from "../components/Navbar";
import VehicleCard, { type Vehicle } from "../components/VehicleCard";
import api from "../services/api";

function Home() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/vehicles", {
          params: { limit: 3 },
        });

       console.log(
  "VEHICLES API RESPONSE:",
  JSON.stringify(response.data, null, 2)
);
        // Extract vehicles from the API response
        const list = Array.isArray(response.data?.vehicles)
          ? response.data.vehicles
          : [];

        setVehicles(list);
      } catch (error) {
        console.error("Failed to fetch featured vehicles:", error);

        setVehicles([]);
        setError("Unable to load vehicles. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedVehicles();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="mb-5 inline-block rounded-full bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400">
              Your journey, your way
            </span>

            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Find Your Perfect
              <span className="block text-blue-500">
                Rental Car
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
              Explore our collection of reliable vehicles and enjoy a
              smooth, comfortable journey wherever you go.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/vehicles"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white hover:bg-blue-700"
              >
                Browse Cars
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/register"
                className="rounded-xl border border-slate-600 px-6 py-3.5 font-semibold text-white hover:bg-slate-800"
              >
                Create Account
              </Link>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200"
              alt="Premium rental sports car"
              className="h-72 w-full rounded-3xl object-cover shadow-2xl md:h-96"
            />

            <div className="absolute -bottom-5 left-5 rounded-xl bg-white p-4 shadow-xl">
              <p className="text-sm text-slate-500">
                Drive with confidence
              </p>
              <p className="font-bold text-slate-900">
                Simple. Safe. Reliable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-600">
              OUR FLEET
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Featured Vehicles
            </h2>

            <p className="mt-2 text-slate-500">
              Find a vehicle that fits your journey.
            </p>
          </div>

          <Link
            to="/vehicles"
            className="flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Cars
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading ? (
          <p className="py-12 text-center text-slate-500">
            Loading vehicles...
          </p>
        ) : error ? (
          <p className="py-12 text-center text-red-600">
            {error}
          </p>
        ) : !Array.isArray(vehicles) || vehicles.length === 0 ? (
          <p className="py-12 text-center text-slate-500">
            No vehicles are currently available.
          </p>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why DriveFlow */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <p className="font-semibold text-blue-600">
              WHY DRIVEFLOW
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              A Better Way to Travel
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <Feature
              icon={<ShieldCheck size={28} />}
              title="Reliable Vehicles"
              description="Choose from vehicles managed through our fleet management system."
            />

            <Feature
              icon={<Clock size={28} />}
              title="Easy Booking"
              description="Book your preferred vehicle with a straightforward booking process."
            />

            <Feature
              icon={<Headphones size={28} />}
              title="Customer Support"
              description="Get assistance when you need help with your rental."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} DriveFlow. All rights reserved.
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <h3 className="text-lg font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-3 leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default Home;
