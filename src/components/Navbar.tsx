"use client";

import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { logoutUser } from "@/lib/slices/authSlice";
import { AppDispatch, AppRootState } from "@/lib/store";

/**
 * Navigation Bar Component for Next.js
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */
export default function Navbar() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isAuthenticated } = useSelector((state: AppRootState) => state.auth);

  const handleLogout = (): void => {
    dispatch(logoutUser());
    router.push("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <h1>OAuth App</h1>

        <ul>
          {isAuthenticated ? (
            <>
              <li>
                <Link href="/dashboard">Dashboard</Link>
              </li>
              <li>
                <Link href="/users">Users</Link>
              </li>
              <li>
                <button onClick={handleLogout} className="btn">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link href="/login">Login</Link>
              </li>
              <li>
                <Link href="/register">Register</Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
