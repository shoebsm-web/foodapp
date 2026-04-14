import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserDataTable() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: 15 };
      if (serviceFilter !== "all") params.service = serviceFilter;
      if (ageFilter !== "all") params.age_group = ageFilter;
      if (cityFilter !== "all") params.city = cityFilter;

      const res = await axios.get(`${API}/users`, { params });
      setUsers(res.data.users);
      setTotal(res.data.total);
      setTotalPages(res.data.total_pages);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  }, [page, serviceFilter, ageFilter, cityFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setPage(1);
  }, [serviceFilter, ageFilter, cityFilter]);

  const ServiceBadge = ({ service }) => (
    <Badge
      className="text-white text-xs font-semibold rounded-sm px-2 py-0.5 border-0"
      style={{ backgroundColor: service === "DoorDash" ? "#EB1700" : "#06C167" }}
      data-testid={`badge-${service.toLowerCase().replace(' ', '-')}`}
    >
      {service}
    </Badge>
  );

  return (
    <Card className="border border-zinc-200 shadow-none bg-white" data-testid="user-data-table">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body">
              Raw Data
            </p>
            <CardTitle className="font-heading text-xl font-bold tracking-tight text-zinc-900">
              User Records
            </CardTitle>
            <div className="flex items-center gap-1.5 mt-1">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-xs text-zinc-500 font-body">{total.toLocaleString()} records</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3" data-testid="table-filters">
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs" data-testid="filter-service">
                <SelectValue placeholder="Service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                <SelectItem value="DoorDash">DoorDash</SelectItem>
                <SelectItem value="Uber Eats">Uber Eats</SelectItem>
              </SelectContent>
            </Select>
            <Select value={ageFilter} onValueChange={setAgeFilter}>
              <SelectTrigger className="w-[130px] h-8 text-xs" data-testid="filter-age">
                <SelectValue placeholder="Age Group" />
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
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="w-[150px] h-8 text-xs" data-testid="filter-city">
                <SelectValue placeholder="City" />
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
      </CardHeader>
      <CardContent className="px-0 pb-4">
        <div className="overflow-x-auto">
          <Table data-testid="users-table">
            <TableHeader>
              <TableRow className="bg-zinc-50 hover:bg-zinc-50">
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body pl-6">
                  Name
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body">
                  Age
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body">
                  Age Group
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body">
                  City
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body">
                  Service
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body text-right">
                  Monthly Spend
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-body text-right pr-6">
                  Orders
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center">
                    <span className="text-sm text-zinc-400">Loading...</span>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center">
                    <span className="text-sm text-zinc-400">No records found</span>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user, idx) => (
                  <TableRow key={user.id || idx} className="data-row" data-testid={`user-row-${idx}`}>
                    <TableCell className="text-sm font-medium text-zinc-900 font-body pl-6">
                      {user.user_name}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600 font-body">{user.age}</TableCell>
                    <TableCell className="text-sm text-zinc-600 font-body">{user.age_group}</TableCell>
                    <TableCell className="text-sm text-zinc-600 font-body">{user.city}</TableCell>
                    <TableCell>
                      <ServiceBadge service={user.service} />
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-zinc-900 font-heading text-right">
                      ${user.monthly_spend.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600 font-body text-right pr-6">
                      {user.total_orders}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 pt-4" data-testid="pagination">
          <p className="text-xs text-zinc-500 font-body">
            Page {page} of {totalPages} ({total} total)
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              data-testid="pagination-prev"
            >
              <ChevronLeft className="w-4 h-4 text-zinc-600" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              data-testid="pagination-next"
            >
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
