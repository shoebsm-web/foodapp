import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import MetricCard from "./MetricCard";
import MarketShareChart from "./MarketShareChart";
import SpendingByAgeChart from "./SpendingByAgeChart";
import TrendsChart from "./TrendsChart";
import CityDistributionChart from "./CityDistributionChart";
import UserDataTable from "./UserDataTable";
import { MapPin, RefreshCw } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [ageGroups, setAgeGroups] = useState([]);
  const [trends, setTrends] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, ageRes, trendsRes, citiesRes] = await Promise.all([
        axios.get(`${API}/analytics/summary`),
        axios.get(`${API}/analytics/age-groups`),
        axios.get(`${API}/analytics/trends`),
        axios.get(`${API}/analytics/cities`),
      ]);
      setSummary(summaryRes.data);
      setAgeGroups(ageRes.data);
      setTrends(trendsRes.data);
      setCities(citiesRes.data);
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const seedAndFetch = useCallback(async () => {
    setSeeding(true);
    try {
      await axios.post(`${API}/seed`);
      await fetchData();
    } catch (err) {
      console.error("Seed failed:", err);
    } finally {
      setSeeding(false);
    }
  }, [fetchData]);

  useEffect(() => {
    seedAndFetch();
  }, [seedAndFetch]);

  if (loading || seeding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50" data-testid="loading-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-zinc-400 mx-auto mb-4" />
          <p className="font-heading text-lg font-bold text-zinc-700">
            {seeding ? "Generating DFW analytics data..." : "Loading dashboard..."}
          </p>
          <p className="text-sm text-zinc-500 mt-1">Please wait a moment</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50" data-testid="dashboard-container">
      {/* Header */}
      <header className="header-bg border-b border-zinc-200 bg-white" data-testid="dashboard-header">
        <div className="relative z-10 w-full max-w-[1600px] mx-auto px-4 md:px-8 py-6 md:py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body mb-2">
                Food Delivery Analytics
              </p>
              <h1 className="font-heading text-3xl md:text-4xl font-black tracking-tight text-zinc-900" data-testid="dashboard-title">
                DFW Market Dashboard
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <MapPin className="w-4 h-4 text-zinc-400" />
                <span className="text-sm text-zinc-500 font-body">Dallas-Fort Worth Metropolitan Area</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#EB1700" }}></span>
                <span className="text-xs font-semibold text-zinc-600 font-body">DoorDash</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#06C167" }}></span>
                <span className="text-xs font-semibold text-zinc-600 font-body">Uber Eats</span>
              </div>
              <button
                onClick={fetchData}
                className="ml-4 p-2 rounded-md border border-zinc-200 hover:bg-zinc-100 transition-colors"
                data-testid="refresh-button"
                title="Refresh data"
              >
                <RefreshCw className="w-4 h-4 text-zinc-500" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-[1600px] mx-auto px-4 md:px-8 py-6 md:py-8">
        {/* Metric Cards */}
        {summary && (
          <div className="dashboard-grid mb-6" data-testid="metrics-section">
            <div className="animate-fade-in stagger-1">
              <MetricCard
                label="Total Users"
                value={summary.total_users.toLocaleString()}
                subtitle="Active in DFW area"
                testId="metric-total-users"
              />
            </div>
            <div className="animate-fade-in stagger-2">
              <MetricCard
                label="DoorDash Users"
                value={summary.doordash_users.toLocaleString()}
                subtitle={`${((summary.doordash_users / summary.total_users) * 100).toFixed(1)}% market share`}
                accent="#EB1700"
                testId="metric-doordash-users"
              />
            </div>
            <div className="animate-fade-in stagger-3">
              <MetricCard
                label="Uber Eats Users"
                value={summary.ubereats_users.toLocaleString()}
                subtitle={`${((summary.ubereats_users / summary.total_users) * 100).toFixed(1)}% market share`}
                accent="#06C167"
                testId="metric-ubereats-users"
              />
            </div>
            <div className="animate-fade-in stagger-4">
              <MetricCard
                label="Avg Monthly Spend"
                value={`$${summary.avg_monthly_spend.toFixed(0)}`}
                subtitle={`~${summary.avg_orders_per_user} orders/user`}
                testId="metric-avg-spend"
              />
            </div>
          </div>
        )}

        {/* Charts Row 1 */}
        <div className="chart-grid mb-6" data-testid="charts-row-1">
          <div className="animate-fade-in stagger-1">
            <MarketShareChart summary={summary} />
          </div>
          <div className="animate-fade-in stagger-2">
            <SpendingByAgeChart data={ageGroups} />
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="chart-grid mb-6" data-testid="charts-row-2">
          <div className="animate-fade-in stagger-3">
            <TrendsChart data={trends} />
          </div>
          <div className="animate-fade-in stagger-4">
            <CityDistributionChart data={cities} />
          </div>
        </div>

        {/* Data Table */}
        <div className="animate-fade-in" data-testid="data-table-section">
          <UserDataTable />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-4 mt-8" data-testid="dashboard-footer">
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8">
          <p className="text-xs text-zinc-400 font-body text-center">
            DFW Food Delivery Analytics Dashboard — Sample data for demonstration purposes
          </p>
        </div>
      </footer>
    </div>
  );
}
