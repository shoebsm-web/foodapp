import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import MetricCard from "./MetricCard";
import MarketShareChart from "./MarketShareChart";
import SpendingByAgeChart from "./SpendingByAgeChart";
import TrendsChart from "./TrendsChart";
import CityDistributionChart from "./CityDistributionChart";
import UserDataTable from "./UserDataTable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3, Table2, PieChart, TrendingUp, Filter, Eye,
  RefreshCw, ChevronRight, LayoutDashboard, Database, Settings,
  HelpCircle, X
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [ageGroups, setAgeGroups] = useState([]);
  const [trends, setTrends] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [filterOpen, setFilterOpen] = useState(true);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [activeSidebarItem, setActiveSidebarItem] = useState("report");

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
      <div className="pbi-layout" data-testid="loading-screen">
        <div className="pbi-sidebar">
          <div className="pbi-sidebar-icon"><LayoutDashboard size={20} /></div>
        </div>
        <div className="pbi-main">
          <div className="pbi-header">
            <span className="pbi-header-title">Loading...</span>
          </div>
          <div className="flex-1 flex items-center justify-center bg-[#F2F2F2]">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 animate-spin text-[#605E5C] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#252423]">
                {seeding ? "Preparing DFW analytics data..." : "Loading report..."}
              </p>
              <p className="text-xs text-[#A19F9D] mt-1">Please wait</p>
            </div>
          </div>
          <div className="pbi-status-bar">
            <span className="pbi-status-text">Connecting...</span>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { id: "report", icon: BarChart3, label: "Report" },
    { id: "data", icon: Database, label: "Data" },
    { id: "model", icon: Table2, label: "Model" },
  ];

  const sidebarBottom = [
    { id: "settings", icon: Settings, label: "Settings" },
    { id: "help", icon: HelpCircle, label: "Help" },
  ];

  return (
    <div className="pbi-layout" data-testid="dashboard-container">
      {/* Power BI Sidebar */}
      <nav className="pbi-sidebar" data-testid="pbi-sidebar">
        {/* Power BI Logo */}
        <div className="w-[48px] h-[48px] flex items-center justify-center mb-2">
          <div className="w-6 h-6 bg-[#F2C811] flex items-center justify-center" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 20% 100%)" }}>
            <span className="text-[#252423] text-[10px] font-bold">PB</span>
          </div>
        </div>
        <div className="pbi-sidebar-separator" />
        {sidebarItems.map((item) => (
          <button
            key={item.id}
            className={`pbi-sidebar-icon ${activeSidebarItem === item.id ? "active" : ""}`}
            onClick={() => setActiveSidebarItem(item.id)}
            title={item.label}
            data-testid={`sidebar-${item.id}`}
          >
            <item.icon size={20} />
          </button>
        ))}
        <div className="flex-1" />
        <div className="pbi-sidebar-separator" />
        {sidebarBottom.map((item) => (
          <button
            key={item.id}
            className="pbi-sidebar-icon"
            title={item.label}
            data-testid={`sidebar-${item.id}`}
          >
            <item.icon size={18} />
          </button>
        ))}
        <div className="h-2" />
      </nav>

      {/* Main Content */}
      <div className="pbi-main" data-testid="pbi-main">
        {/* Header */}
        <header className="pbi-header" data-testid="pbi-header">
          <span className="pbi-header-title">DFW Food Delivery Analytics</span>
          <ChevronRight size={12} className="text-[#A19F9D]" />
          <span className="pbi-header-breadcrumb">
            {activeTab === "overview" ? "Overview" : "User Records"}
          </span>
          <div className="flex-1" />
          <span className="text-[11px] text-[#A19F9D]">Dallas-Fort Worth Metro</span>
        </header>

        {/* Toolbar */}
        <div className="pbi-toolbar" data-testid="pbi-toolbar">
          <button
            className="pbi-toolbar-btn"
            onClick={fetchData}
            data-testid="refresh-button"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <div className="pbi-toolbar-divider" />
          <button
            className={`pbi-toolbar-btn ${filterOpen ? "active" : ""}`}
            onClick={() => setFilterOpen(!filterOpen)}
            data-testid="toggle-filters-btn"
          >
            <Filter size={14} /> Filters
          </button>
          <div className="pbi-toolbar-divider" />
          <button className="pbi-toolbar-btn" data-testid="focus-mode-btn">
            <Eye size={14} /> Focus mode
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3 mr-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5" style={{ backgroundColor: "#EB1700" }} />
              <span className="text-[11px] text-[#605E5C] font-semibold">DoorDash</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5" style={{ backgroundColor: "#06C167" }} />
              <span className="text-[11px] text-[#605E5C] font-semibold">Uber Eats</span>
            </div>
          </div>
        </div>

        {/* Content Area (Canvas + Filter Pane) */}
        <div className="flex flex-1 overflow-hidden">
          {/* Canvas */}
          <div className="pbi-canvas" data-testid="pbi-canvas">
            <div className="pbi-canvas-inner">
              {activeTab === "overview" && (
                <>
                  {/* KPI Metric Cards */}
                  {summary && (
                    <div className="pbi-metrics-grid" data-testid="metrics-section">
                      <MetricCard
                        label="Total Users"
                        value={summary.total_users.toLocaleString()}
                        subtitle="Active in DFW"
                        accent="#118DFF"
                        testId="metric-total-users"
                      />
                      <MetricCard
                        label="DoorDash Users"
                        value={summary.doordash_users.toLocaleString()}
                        subtitle={`${((summary.doordash_users / summary.total_users) * 100).toFixed(1)}% share`}
                        accent="#EB1700"
                        testId="metric-doordash-users"
                      />
                      <MetricCard
                        label="Uber Eats Users"
                        value={summary.ubereats_users.toLocaleString()}
                        subtitle={`${((summary.ubereats_users / summary.total_users) * 100).toFixed(1)}% share`}
                        accent="#06C167"
                        testId="metric-ubereats-users"
                      />
                      <MetricCard
                        label="Avg Monthly Spend"
                        value={`$${summary.avg_monthly_spend.toFixed(0)}`}
                        subtitle={`${summary.avg_orders_per_user} orders/user`}
                        accent="#F2C811"
                        testId="metric-avg-spend"
                      />
                    </div>
                  )}

                  {/* Charts Row 1 */}
                  <div className="pbi-charts-grid" data-testid="charts-row-1">
                    <MarketShareChart summary={summary} />
                    <SpendingByAgeChart data={ageGroups} />
                  </div>

                  {/* Charts Row 2 */}
                  <div className="pbi-charts-grid" data-testid="charts-row-2">
                    <TrendsChart data={trends} />
                    <CityDistributionChart data={cities} />
                  </div>
                </>
              )}

              {activeTab === "data" && (
                <UserDataTable
                  serviceFilter={serviceFilter}
                  ageFilter={ageFilter}
                  cityFilter={cityFilter}
                />
              )}
            </div>
          </div>

          {/* Filter Pane */}
          <aside
            className={`pbi-filter-pane ${filterOpen ? "" : "collapsed"}`}
            data-testid="filter-pane"
          >
            <div className="pbi-filter-pane-header">
              <span>Filters</span>
              <button onClick={() => setFilterOpen(false)} data-testid="close-filter-btn">
                <X size={14} className="text-[#605E5C]" />
              </button>
            </div>
            <div className="pbi-filter-section">
              <div className="pbi-filter-label">Filters on this page</div>

              <div className="mb-4">
                <p className="text-[11px] font-semibold text-[#252423] mb-1.5">Service</p>
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger className="h-8 text-xs rounded-none border-[#E1DFDD]" data-testid="filter-service">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Services</SelectItem>
                    <SelectItem value="DoorDash">DoorDash</SelectItem>
                    <SelectItem value="Uber Eats">Uber Eats</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="mb-4">
                <p className="text-[11px] font-semibold text-[#252423] mb-1.5">Age Group</p>
                <Select value={ageFilter} onValueChange={setAgeFilter}>
                  <SelectTrigger className="h-8 text-xs rounded-none border-[#E1DFDD]" data-testid="filter-age">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ages</SelectItem>
                    <SelectItem value="18-24">18-24</SelectItem>
                    <SelectItem value="25-34">25-34</SelectItem>
                    <SelectItem value="35-44">35-44</SelectItem>
                    <SelectItem value="45-54">45-54</SelectItem>
                    <SelectItem value="55-64">55-64</SelectItem>
                    <SelectItem value="65+">65+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="mb-4">
                <p className="text-[11px] font-semibold text-[#252423] mb-1.5">City</p>
                <Select value={cityFilter} onValueChange={setCityFilter}>
                  <SelectTrigger className="h-8 text-xs rounded-none border-[#E1DFDD]" data-testid="filter-city">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    <SelectItem value="Dallas">Dallas</SelectItem>
                    <SelectItem value="Fort Worth">Fort Worth</SelectItem>
                    <SelectItem value="Arlington">Arlington</SelectItem>
                    <SelectItem value="Plano">Plano</SelectItem>
                    <SelectItem value="Irving">Irving</SelectItem>
                    <SelectItem value="Frisco">Frisco</SelectItem>
                    <SelectItem value="McKinney">McKinney</SelectItem>
                    <SelectItem value="Denton">Denton</SelectItem>
                    <SelectItem value="Garland">Garland</SelectItem>
                    <SelectItem value="Grand Prairie">Grand Prairie</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pbi-filter-section">
              <div className="pbi-filter-label">Visual Legend</div>
              <div className="space-y-2 mt-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3" style={{ backgroundColor: "#EB1700" }} />
                  <span className="text-xs text-[#252423]">DoorDash</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3" style={{ backgroundColor: "#06C167" }} />
                  <span className="text-xs text-[#252423]">Uber Eats</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Report Tabs */}
        <div className="pbi-tabs-bar" data-testid="pbi-tabs">
          <button
            className={`pbi-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
            data-testid="tab-overview"
          >
            <PieChart size={12} className="mr-1.5" /> Overview
          </button>
          <button
            className={`pbi-tab ${activeTab === "data" ? "active" : ""}`}
            onClick={() => setActiveTab("data")}
            data-testid="tab-data"
          >
            <Table2 size={12} className="mr-1.5" /> User Records
          </button>
          <button
            className="pbi-tab"
            data-testid="tab-trends"
            onClick={() => setActiveTab("overview")}
          >
            <TrendingUp size={12} className="mr-1.5" /> Trends
          </button>
        </div>

        {/* Status Bar */}
        <div className="pbi-status-bar" data-testid="pbi-status-bar">
          <span className="pbi-status-text">
            Data loaded: {summary?.total_users || 0} records | DFW Metro Area | Last refreshed: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
}
