"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentUser, signOut } from "@/services/auth";
import type { AuthUser } from "@/services/auth";

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function reloadUser() {
    try {
      const currentUser = await fetchCurrentUser();
      if (!currentUser) {
        router.push("/auth/login");
        return;
      }
      setUser(currentUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load user.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reloadUser();
  }, [router]);

  const logout = () => {
    signOut();
    router.push("/auth/login");
  };

  return { user, loading, error, logout, reloadUser };
}
