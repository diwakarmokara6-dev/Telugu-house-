// Auth context using Firebase Auth.
// Provides current user + role (customer/admin), sign in/up/out helpers.
// Session persistence is Firebase's default (browserLocalPersistence).
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseConfigured, getDb, getFirebaseAuth } from "./firebase";
import type { Role, UserDoc } from "./types";

interface AuthValue {
  user: User | null;
  profile: UserDoc | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  forgot: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  role: Role | null;
  isAdmin: boolean;
}

const Ctx = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const db = getDb()!;
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists()) {
          setProfile(snap.data() as UserDoc);
        } else {
          // First-time doc for users created outside signUp (shouldn't normally happen).
          const p: UserDoc = {
            uid: u.uid,
            name: u.displayName ?? (u.email ?? "").split("@")[0],
            email: u.email ?? "",
            role: "customer",
          };
          await setDoc(doc(db, "users", u.uid), { ...p, createdAt: serverTimestamp() });
          setProfile(p);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const value: AuthValue = {
    user,
    profile,
    loading,
    configured: firebaseConfigured,
    role: profile?.role ?? null,
    isAdmin: profile?.role === "admin",
    signIn: async (email, password) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase not configured");
      await signInWithEmailAndPassword(auth, email, password);
    },
    signUp: async (name, email, password, phone) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase not configured");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      const db = getDb()!;
      const p: UserDoc = { uid: cred.user.uid, name, email, phone, role: "customer" };
      await setDoc(doc(db, "users", cred.user.uid), { ...p, createdAt: serverTimestamp() });
      setProfile(p);
    },
    forgot: async (email) => {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase not configured");
      await sendPasswordResetEmail(auth, email);
    },
    logout: async () => {
      const auth = getFirebaseAuth();
      if (!auth) return;
      await signOut(auth);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>");
  return v;
}
