"use client";

import CurrencyIcon from "@/components/CurrencyIcon";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { SkeletonPage } from "@/components/Skeleton";
import { usersApi, type UsersListResponse } from "@/lib/api";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import type { User } from "@/types";
import { ConsultantLevel, UserRole } from "@/types";
import {
    Award,
    Calendar,
    Crown,
    Edit2,
    Filter,
    Mail,
    Phone,
    Plus,
    Save,
    Search,
    Shield,
    ShieldCheck,
    Star,
    UserCheck,
    User as UserIcon,
    UserPlus,
    Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      const data = (await usersApi.list()) as UsersListResponse;
      setUsers(data?.users ?? []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load users";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Filter users
  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.firstName.toLowerCase().includes(search.toLowerCase()) ||
        u.lastName.toLowerCase().includes(search.toLowerCase()) ||
        u.mobile.toLowerCase().includes(search.toLowerCase()) ||
        (u.email?.toLowerCase().includes(search.toLowerCase()) ?? false);
      const matchesRole = !roleFilter || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Stats
  const stats = useMemo(() => {
    const admins = users.filter((u) => u.role === UserRole.ADMIN).length;
    const consultants = users.filter((u) => u.role === UserRole.CONSULTANT).length;
    const customers = users.filter((u) => u.role === UserRole.CUSTOMER).length;
    const active = users.filter((u) => u.isActive).length;
    return { total: users.length, admins, consultants, customers, active };
  }, [users]);

  if (loading) {
    return <SkeletonPage showStats statsCount={4} tableColumns={8} />;
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage organization users and roles"
        action={
          <button
            className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-sm"
            onClick={() => setShowCreate(true)}
          >
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500">Total Users</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.admins}</p>
            <p className="text-xs text-gray-500">Administrators</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.consultants}</p>
            <p className="text-xs text-gray-500">Consultants</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            <p className="text-xs text-gray-500">Active Users</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            placeholder="Search by name, mobile or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select
            className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white appearance-none cursor-pointer"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value={UserRole.ADMIN}>Admins</option>
            <option value={UserRole.CONSULTANT}>Consultants</option>
            <option value={UserRole.CUSTOMER}>Customers</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No users found. Add your first user!" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Mobile
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Commission
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold",
                          u.role === UserRole.ADMIN
                            ? "bg-red-100 text-red-700"
                            : u.role === UserRole.CONSULTANT
                            ? "bg-purple-100 text-purple-700"
                            : "bg-brand-100 text-brand-700"
                        )}>
                          {u.firstName[0]}{u.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {u.firstName} {u.lastName}
                          </p>
                          {u.role === UserRole.ADMIN && (
                            <span className="text-xs text-red-500 flex items-center gap-0.5">
                              <Crown className="h-3 w-3" /> Administrator
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                        {u.mobile}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.email ? (
                        <span className="flex items-center gap-1.5 text-sm text-gray-600">
                          <Mail className="h-3.5 w-3.5 text-gray-400" />
                          {u.email}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                          u.role === UserRole.ADMIN
                            ? "bg-red-100 text-red-700"
                            : u.role === UserRole.CONSULTANT
                            ? "bg-purple-100 text-purple-700"
                            : "bg-gray-100 text-gray-700"
                        )}
                      >
                        {u.role === UserRole.ADMIN && <Shield className="h-3 w-3" />}
                        {u.role === UserRole.CONSULTANT && <Award className="h-3 w-3" />}
                        {u.role === UserRole.CUSTOMER && <UserIcon className="h-3 w-3" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.consultantLevel ? (
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium capitalize",
                          u.consultantLevel === ConsultantLevel.PLATINUM
                            ? "bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700"
                            : u.consultantLevel === ConsultantLevel.GOLD
                            ? "bg-yellow-100 text-yellow-700"
                            : u.consultantLevel === ConsultantLevel.SILVER
                            ? "bg-gray-200 text-gray-700"
                            : "bg-orange-100 text-orange-700"
                        )}>
                          <Star className="h-3 w-3" />
                          {u.consultantLevel}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm font-medium text-green-600">
                        <CurrencyIcon className="h-3.5 w-3.5" />
                        {formatCurrency(u.commissionBalance ?? 0)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm font-medium text-yellow-600">
                        <Star className="h-3.5 w-3.5 fill-yellow-400" />
                        {formatNumber(u.loyaltyPoints ?? 0)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex px-2 py-1 rounded-full text-xs font-medium",
                          u.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        )}
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setEditUser(u)}
                        className="p-2 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                        title="Edit user"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CreateUserModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => {
          setShowCreate(false);
          loadUsers();
        }}
      />

      <EditUserModal
        user={editUser}
        open={!!editUser}
        onClose={() => setEditUser(null)}
        onUpdated={() => {
          setEditUser(null);
          loadUsers();
        }}
      />
    </>
  );
}

// ─── Create User Modal ───────────────────────────────

interface CreateUserFormState {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  password: string;
  role: UserRole;
  consultantLevel: ConsultantLevel | "";
}

const INITIAL_USER_FORM: CreateUserFormState = {
  firstName: "",
  lastName: "",
  mobile: "",
  email: "",
  password: "",
  role: UserRole.CUSTOMER,
  consultantLevel: "",
};

interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

function CreateUserModal({ open, onClose, onCreated }: CreateUserModalProps) {
  const [form, setForm] = useState<CreateUserFormState>(INITIAL_USER_FORM);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setForm(INITIAL_USER_FORM);
  }, [open]);

  const update = (field: keyof CreateUserFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await usersApi.create({
        firstName: form.firstName,
        lastName: form.lastName,
        mobile: form.mobile,
        email: form.email || undefined,
        password: form.password,
        role: form.role,
        ...(form.role === UserRole.CONSULTANT && form.consultantLevel && {
          consultantLevel: form.consultantLevel,
        }),
      });
      toast.success("User created successfully!");
      onCreated();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create user";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New User" wide>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Personal Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <UserIcon className="h-4 w-4 text-gray-400" />
            Personal Information
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.firstName}
                onChange={update("firstName")}
                placeholder="John"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.lastName}
                onChange={update("lastName")}
                placeholder="Doe"
                required
              />
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Phone className="h-4 w-4 text-gray-400" />
            Account Details
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              type="tel"
              value={form.mobile}
              onChange={update("mobile")}
              placeholder="9876543210"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              type="email"
              value={form.email}
              onChange={update("email")}
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              type="password"
              value={form.password}
              onChange={update("password")}
              placeholder="••••••••"
              required
            />
            <p className="text-xs text-gray-400 mt-1">Minimum 8 characters</p>
          </div>
        </div>

        {/* Role & Level */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Shield className="h-4 w-4 text-gray-400" />
            Role & Permissions
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                User Role <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                value={form.role}
                onChange={update("role")}
                required
              >
                <option value={UserRole.CUSTOMER}>👤 Customer</option>
                <option value={UserRole.CONSULTANT}>🏅 Consultant</option>
                <option value={UserRole.ADMIN}>🛡️ Administrator</option>
              </select>
            </div>
            {form.role === UserRole.CONSULTANT && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Consultant Level
                </label>
                <select
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                  value={form.consultantLevel}
                  onChange={update("consultantLevel")}
                >
                  <option value="">Select level...</option>
                  <option value={ConsultantLevel.BRONZE}>🥉 Bronze</option>
                  <option value={ConsultantLevel.SILVER}>🥈 Silver</option>
                  <option value={ConsultantLevel.GOLD}>🥇 Gold</option>
                  <option value={ConsultantLevel.PLATINUM}>💎 Platinum</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Role Info */}
        <div className={cn(
          "rounded-lg p-4 text-sm",
          form.role === UserRole.ADMIN
            ? "bg-red-50 border border-red-100"
            : form.role === UserRole.CONSULTANT
            ? "bg-purple-50 border border-purple-100"
            : "bg-blue-50 border border-blue-100"
        )}>
          <div className="flex items-center gap-2 font-medium mb-1">
            {form.role === UserRole.ADMIN && <ShieldCheck className="h-4 w-4 text-red-600" />}
            {form.role === UserRole.CONSULTANT && <Award className="h-4 w-4 text-purple-600" />}
            {form.role === UserRole.CUSTOMER && <UserIcon className="h-4 w-4 text-blue-600" />}
            <span className={
              form.role === UserRole.ADMIN
                ? "text-red-700"
                : form.role === UserRole.CONSULTANT
                ? "text-purple-700"
                : "text-blue-700"
            }>
              {form.role} Permissions
            </span>
          </div>
          <p className={
            form.role === UserRole.ADMIN
              ? "text-red-600"
              : form.role === UserRole.CONSULTANT
              ? "text-purple-600"
              : "text-blue-600"
          }>
            {form.role === UserRole.ADMIN
              ? "Full access to all features including settings, users, and reports."
              : form.role === UserRole.CONSULTANT
              ? "Can record sales, view commissions, and manage customers."
              : "Can view purchases, earn loyalty points, and redeem rewards."}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            disabled={busy}
          >
            {busy ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create User
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Edit User Modal ───────────────────────────────

interface EditUserFormState {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  role: UserRole;
  consultantLevel: ConsultantLevel | "";
  isActive: boolean;
}

interface EditUserModalProps {
  user: User | null;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

function EditUserModal({ user, open, onClose, onUpdated }: EditUserModalProps) {
  const [form, setForm] = useState<EditUserFormState>({
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    role: UserRole.CUSTOMER,
    consultantLevel: "",
    isActive: true,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user && open) {
      setForm({
        firstName: user.firstName,
        lastName: user.lastName,
        mobile: user.mobile,
        email: user.email || "",
        role: user.role,
        consultantLevel: user.consultantLevel || "",
        isActive: user.isActive,
      });
    }
  }, [user, open]);

  const update = (field: keyof EditUserFormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const value = e.target.type === "checkbox" 
      ? (e.target as HTMLInputElement).checked 
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      await usersApi.update(user._id, {
        firstName: form.firstName,
        lastName: form.lastName,
        mobile: form.mobile,
        email: form.email || undefined,
        role: form.role,
        ...(form.role === UserRole.CONSULTANT && form.consultantLevel && {
          consultantLevel: form.consultantLevel as ConsultantLevel,
        }),
        isActive: form.isActive,
      } as Partial<User>);
      toast.success("User updated successfully!");
      onUpdated();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update user";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <Modal open={open} onClose={onClose} title="Edit User" wide>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Personal Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <UserIcon className="h-4 w-4 text-gray-400" />
            Personal Information
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.firstName}
                onChange={update("firstName")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                value={form.lastName}
                onChange={update("lastName")}
                required
              />
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Phone className="h-4 w-4 text-gray-400" />
            Account Details
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              type="tel"
              value={form.mobile}
              onChange={update("mobile")}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              type="email"
              value={form.email}
              onChange={update("email")}
            />
          </div>
        </div>

        {/* Role & Level */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Shield className="h-4 w-4 text-gray-400" />
            Role & Permissions
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                User Role <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                value={form.role}
                onChange={update("role")}
                required
              >
                <option value={UserRole.CUSTOMER}>👤 Customer</option>
                <option value={UserRole.CONSULTANT}>🏅 Consultant</option>
                <option value={UserRole.ADMIN}>🛡️ Administrator</option>
              </select>
            </div>
            {form.role === UserRole.CONSULTANT && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Consultant Level
                </label>
                <select
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-white"
                  value={form.consultantLevel}
                  onChange={update("consultantLevel")}
                >
                  <option value="">Select level...</option>
                  <option value={ConsultantLevel.BRONZE}>🥉 Bronze</option>
                  <option value={ConsultantLevel.SILVER}>🥈 Silver</option>
                  <option value={ConsultantLevel.GOLD}>🥇 Gold</option>
                  <option value={ConsultantLevel.PLATINUM}>💎 Platinum</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            id="isActive"
            checked={form.isActive}
            onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-gray-300 rounded"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
            User is active
          </label>
          <span className="text-xs text-gray-500">
            Inactive users cannot log in
          </span>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            disabled={busy}
          >
            {busy ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
