import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="nav">
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
      <Link href="/contact">Contact</Link>
      <Link href="/users" className="right">Users</Link>
    </nav>
  );
}

