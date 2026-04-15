import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserDataTable({ serviceFilter, ageFilter, cityFilter }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const prevFilters = useRef({ serviceFilter, ageFilter, cityFilter });

  useEffect(() => {
    // Reset page to 1 when any filter changes
    const filtersChanged =
      prevFilters.current.serviceFilter !== serviceFilter ||
      prevFilters.current.ageFilter !== ageFilter ||
      prevFilters.current.cityFilter !== cityFilter;
    
    prevFilters.current = { serviceFilter, ageFilter, cityFilter };
    
    const currentPage = filtersChanged ? 1 : page;
    if (filtersChanged && page !== 1) {
      setPage(1);
      return; // useEffect will re-run when page changes to 1
    }

    let cancelled = false;
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const params = { page: currentPage, page_size: 20 };
        if (serviceFilter && serviceFilter !== "all") params.service = serviceFilter;
        if (ageFilter && ageFilter !== "all") params.age_group = ageFilter;
        if (cityFilter && cityFilter !== "all") params.city = cityFilter;

        const res = await axios.get(`${API}/users`, { params });
        if (!cancelled) {
          setUsers(res.data.users);
          setTotal(res.data.total);
          setTotalPages(res.data.total_pages);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUsers();
    return () => { cancelled = true; };
  }, [page, serviceFilter, ageFilter, cityFilter]);

  return (
    <div className="pbi-visual" data-testid="user-data-table">
      <div className="pbi-visual-header flex items-center justify-between">
        <span>User Records</span>
        <div className="flex items-center gap-1.5">
          <Users size={12} className="text-[#A19F9D]" />
          <span className="text-[10px] text-[#A19F9D] font-normal">{total.toLocaleString()} records</span>
        </div>
      </div>
      <div className="px-0 pb-2">
        <div className="overflow-x-auto">
          <Table data-testid="users-table">
            <TableHeader>
              <TableRow className="bg-[#F3F2F1] hover:bg-[#F3F2F1] border-b border-[#E1DFDD]">
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] pl-4 h-8">Name</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] h-8">Age</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] h-8">Age Group</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] h-8">City</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] h-8">Service</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] text-right h-8">Monthly Spend</TableHead>
                <TableHead className="text-[10px] font-bold uppercase tracking-wider text-[#605E5C] text-right pr-4 h-8">Orders</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <span className="text-xs text-[#A19F9D]">Loading...</span>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <span className="text-xs text-[#A19F9D]">No records found</span>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user, idx) => (
                  <TableRow
                    key={user.id || idx}
                    className={`border-b border-[#F3F2F1] hover:bg-[#F3F2F1] ${idx % 2 === 0 ? "" : "bg-[#FAFAFA]"}`}
                    data-testid={`user-row-${idx}`}
                  >
                    <TableCell className="text-[12px] font-medium text-[#252423] pl-4 py-1.5">{user.user_name}</TableCell>
                    <TableCell className="text-[12px] text-[#605E5C] py-1.5">{user.age}</TableCell>
                    <TableCell className="text-[12px] text-[#605E5C] py-1.5">{user.age_group}</TableCell>
                    <TableCell className="text-[12px] text-[#605E5C] py-1.5">{user.city}</TableCell>
                    <TableCell className="py-1.5">
                      <span
                        className={user.service === "DoorDash" ? "pbi-badge-doordash" : "pbi-badge-ubereats"}
                        data-testid={`badge-${user.service.toLowerCase().replace(' ', '-')}`}
                      >
                        {user.service}
                      </span>
                    </TableCell>
                    <TableCell className="text-[12px] font-semibold text-[#252423] text-right py-1.5">
                      ${user.monthly_spend.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-[12px] text-[#605E5C] text-right pr-4 py-1.5">{user.total_orders}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1" data-testid="pagination">
          <p className="text-[11px] text-[#A19F9D]">
            Page {page} of {totalPages} ({total} total)
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1 border border-[#E1DFDD] hover:bg-[#F3F2F1] disabled:opacity-30 disabled:cursor-not-allowed"
              data-testid="pagination-prev"
            >
              <ChevronLeft size={14} className="text-[#605E5C]" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1 border border-[#E1DFDD] hover:bg-[#F3F2F1] disabled:opacity-30 disabled:cursor-not-allowed"
              data-testid="pagination-next"
            >
              <ChevronRight size={14} className="text-[#605E5C]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
