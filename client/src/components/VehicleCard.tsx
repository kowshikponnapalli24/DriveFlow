
import { Link } from "react-router-dom";
import { Users, Fuel, Settings, ArrowRight } from "lucide-react";

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  fuelType: string;
  transmission: string;
  seats: number;
  rentPerDay: number | string;
  imageUrl?: string | null;
  location?: string | null;
  status: string;

  // Vehicle reviews and rating count
  reviews?: { rating: number }[];
  _count?: {
    reviews: number;
  };
}

interface Props {
  vehicle: Vehicle;
}

function VehicleCard({ vehicle }: Props) {
  const price = Number(vehicle.rentPerDay);

  // Calculate average vehicle rating
  const averageRating =
    vehicle.reviews && vehicle.reviews.length > 0
      ? (
          vehicle.reviews.reduce(
            (sum, review) => sum + review.rating,
            0
          ) / vehicle.reviews.length
        ).toFixed(1)
      : null;

  // Get total number of reviews
  const reviewCount =
    vehicle._count?.reviews ?? vehicle.reviews?.length ?? 0;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-52 bg-slate-100">
        <img
          src={
            vehicle.imageUrl ||
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900"
          }
          alt={`${vehicle.make} ${vehicle.model}`}
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.src =
              "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900";
          }}
        />

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700 shadow">
          Available
        </span>
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {vehicle.make} {vehicle.model}
            </h3>
            <p className="text-sm text-slate-500">{vehicle.year}</p>
          </div>

          <p className="whitespace-nowrap text-lg font-bold text-blue-600">
            ₹{price.toLocaleString("en-IN")}
            <span className="text-xs font-normal text-slate-500">
              {" "}/day
            </span>
          </p>
        </div>

        {/* Vehicle Rating */}
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="text-amber-500">★</span>

          <span className="font-semibold text-slate-800">
            {averageRating ?? "New"}
          </span>

          <span className="text-slate-400">
            ({reviewCount} reviews)
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-4">
          <div className="flex flex-col items-center gap-1 text-slate-600">
            <Users size={18} />
            <span className="text-xs">{vehicle.seats} Seats</span>
          </div>

          <div className="flex flex-col items-center gap-1 text-slate-600">
            <Fuel size={18} />
            <span className="text-xs">{vehicle.fuelType}</span>
          </div>

          <div className="flex flex-col items-center gap-1 text-slate-600">
            <Settings size={18} />
            <span className="text-xs">{vehicle.transmission}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">
            {vehicle.location || "Location available on request"}
          </span>

          <Link
            to={`/vehicles/${vehicle.id}`}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            View Details
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default VehicleCard;
