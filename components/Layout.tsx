import { ReactNode } from "react";
import Navbar from "./Navbar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="app">
      <div className="card">
        <Navbar />
        {children}
      </div>
    </main>
  );
}

