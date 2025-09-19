import Head from "next/head";
import Navbar from "../components/Navbar";
import VehicleTabs from "../components/VehicleTabs";
import VinForm from "../components/VinForm";

export default function Home() {
  return (
    <>
      <Head>
        <title>VIN Fraud Shield</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold tracking-tight">VIN Fraud Shield</h1>
            <p className="text-slate-300">Protecting vehicle buyers from fraud and hidden risks</p>
          </div>

          <div className="card p-6 space-y-5">
            <VehicleTabs />
            <label className="block text-sm text-slate-300">VIN for car</label>
            <VinForm />
          </div>
        </div>
      </main>
    </>
  );
}
