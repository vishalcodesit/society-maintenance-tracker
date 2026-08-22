import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { IconBuilding, IconList, IconPlus, IconBell, IconChart, IconClipboard, IconLogout } from "./Icons";

function NavItem({ to, icon: Icon, children }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive ? "bg-brand-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        }`
      }
    >
      <Icon width={16} height={16} strokeWidth={2} />
      <span className="hidden md:inline">{children}</span>
    </NavLink>
  );
}

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-lg text-slate-50">
          <span className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center text-white shadow-lift">
            <IconBuilding width={18} height={18} strokeWidth={2} />
          </span>
          <span className="hidden sm:inline">Society Tracker</span>
        </Link>

        {user && (
          <nav className="flex items-center gap-1">
            {user.role === "RESIDENT" && (
              <>
                <NavItem to="/complaints" icon={IconList}>My Complaints</NavItem>
                <NavItem to="/complaints/new" icon={IconPlus}>Raise Complaint</NavItem>
                <NavItem to="/notices" icon={IconBell}>Notice Board</NavItem>
              </>
            )}
            {user.role === "ADMIN" && (
              <>
                <NavItem to="/admin" icon={IconChart}>Dashboard</NavItem>
                <NavItem to="/admin/complaints" icon={IconClipboard}>Complaints</NavItem>
                <NavItem to="/admin/notices" icon={IconBell}>Notices</NavItem>
              </>
            )}
            <div className="ml-2 flex items-center gap-3 pl-3 border-l border-slate-800">
              <div className="hidden sm:flex items-center gap-2">
                <span className="h-8 w-8 rounded-full bg-brand-500/15 text-brand-300 text-xs font-bold flex items-center justify-center">
                  {initials(user.name)}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-medium text-slate-200">{user.name}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{user.role.toLowerCase()}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
              >
                <IconLogout width={18} height={18} />
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
