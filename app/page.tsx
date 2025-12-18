import ClientDashboard from "./dashboard/ClientDashboard";

// Server component: fetch analysis from internal API and pass top5 to client dashboard
export default async function Home() {
  let top5 = null;
  try {
    const backend = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000').replace(/\/$/, '');
    const res = await fetch(`${backend}/api/analysis`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      top5 = data.top5 ?? null;
    }
  } catch (e) {
    // ignore — client will try to fetch as fallback
    top5 = null;
  }

  // Pass top5 into the client dashboard as a prop
  return <ClientDashboard top5={top5} />;
}
