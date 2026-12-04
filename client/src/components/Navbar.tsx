
import { Link, useNavigate } from "react-router-dom";
import { CarFront, Menu, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <CarFront size={30} className="text-blue-600" />
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            Drive<span className="text-blue-600">Flow</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-slate-600 hover:text-blue-600"
          >
            Home
          </Link>

          <Link
            to="/vehicles"
            className="text-sm font-medium text-slate-600 hover:text-blue-600"
          >
            Browse Cars
          </Link>

          {user?.role === "CUSTOMER" && (
            <Link
              to="/my-bookings"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              My Bookings
            </Link>
          )}
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-3">

          {user ? (
            <>
              {/* Username */}
              <span className="hidden text-sm font-medium text-slate-700 sm:block">
                Hi, {user.name}
              </span>

              {/* Notification Bell */}
              <NotificationBell />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden text-sm font-semibold text-slate-700 hover:text-blue-600 sm:block"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}

          {/* Mobile Menu */}
          <button
            className="rounded-lg p-2 text-slate-600 md:hidden"
            aria-label="Menu"
          >
            <Menu size={22} />
          </button>

        </div>
      </nav>
    </header>
  );
}

export default Navbar;
