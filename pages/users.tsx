import Head from "next/head";
import Link from "next/link";

export default function UsersPage() {
  return (
    <>
      <Head><title>Users • VIN Fraud Shield</title></Head>
      <main className="page">
        <section className="shell">
          <h1 className="title">Users</h1>
          <p className="subtitle">Coming soon: searchable users and recent activity.</p>
          <Link className="secondary" href="/">← Back home</Link>
        </section>
      </main>
    </>
  );
}

