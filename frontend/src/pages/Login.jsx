import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Input, ErrorText } from "../components/UI";
import AuthBrandPanel from "../components/AuthBrandPanel";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === "ADMIN" ? "/admin" : "/complaints");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      <AuthBrandPanel />

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm animate-fade-in-up">
          <div className="text-center lg:text-left mb-8">
            <h1 className="text-2xl font-display font-extrabold text-slate-50">Welcome back</h1>
            <p className="text-sm text-slate-400 mt-1.5">Sign in to your society account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
            <ErrorText>{error}</ErrorText>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="text-sm text-center lg:text-left text-slate-400 mt-6">
            New resident?{" "}
            <Link to="/register" className="text-brand-400 font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          <div className="mt-8 pt-5 border-t border-slate-800 text-xs text-slate-500 text-center lg:text-left leading-relaxed">
            <p className="font-semibold text-slate-400 mb-1">Demo credentials</p>
            Admin — admin@society.local / Admin@123
            <br />
            Resident — resident@society.local / Resident@123
          </div>
        </div>
      </div>
    </div>
  );
}
