"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  FileWarning,
  Users,
  Filter,
} from "lucide-react";
import { z } from "zod";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import { Client, ClientStatus, ClientType, ServiceType } from "@/types/caflow";
import { formatDate, formatINR } from "@/lib/utils";

const ALL_SERVICES: ServiceType[] = [
  "GST Filing",
  "Income Tax",
  "TDS Compliance",
  "Statutory Audit",
  "Tax Audit",
  "ROC Filing",
  "Accounting & Bookkeeping",
  "Advisory",
];

const CLIENT_FORM_SCHEMA = z.object({
  name: z.string().min(2, "Business / Client name is required"),
  contactPerson: z.string().min(2, "Contact person is required"),
  pan: z.string().min(6, "Demo PAN is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(8, "Enter a valid phone number"),
  address: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
});

export default function ClientsPage() {
  const { state, addClient, updateClient, deleteClient } = useCAFlow();

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [pan, setPan] = useState("DEMOCL999A");
  const [gstin, setGstin] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 98220 00000");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Pune");
  const [clientType, setClientType] = useState<ClientType>("Private Limited");
  const [services, setServices] = useState<ServiceType[]>(["GST Filing", "Income Tax"]);
  const [assignedStaffId, setAssignedStaffId] = useState(state.staff[0]?.id || "stf-1");
  const [status, setStatus] = useState<ClientStatus>("Active");
  const [annualRetainer, setAnnualRetainer] = useState("120000");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openAddModal = () => {
    setEditingClient(null);
    setName("");
    setContactPerson("");
    setPan("DEMOCL999A");
    setGstin("");
    setEmail("");
    setPhone("+91 98220 00000");
    setAddress("");
    setCity("Pune");
    setClientType("Private Limited");
    setServices(["GST Filing", "Income Tax"]);
    setAssignedStaffId(state.staff[0]?.id || "stf-1");
    setStatus("Active");
    setAnnualRetainer("120000");
    setNotes("");
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setContactPerson(client.contactPerson);
    setPan(client.pan);
    setGstin(client.gstin || "");
    setEmail(client.email);
    setPhone(client.phone);
    setAddress(client.address);
    setCity(client.city);
    setClientType(client.clientType);
    setServices(client.services);
    setAssignedStaffId(client.assignedStaffId);
    setStatus(client.status);
    setAnnualRetainer(String(client.annualRetainer));
    setNotes(client.notes || "");
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = CLIENT_FORM_SCHEMA.safeParse({
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      pan: pan.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
    });
    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        nextErr[String(i.path[0] || "form")] = i.message;
      });
      setErrors(nextErr);
      return;
    }

    const payload: Omit<Client, "id"> = {
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      pan: pan.trim().toUpperCase(),
      gstin: gstin.trim().toUpperCase() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      clientType,
      services: services.length ? services : ["GST Filing"],
      assignedStaffId,
      onboardingDate: editingClient?.onboardingDate || new Date().toISOString().slice(0, 10),
      status,
      annualRetainer: Number(annualRetainer) || 60000,
      notes: notes.trim() || undefined,
    };

    if (editingClient) {
      updateClient(editingClient.id, payload);
    } else {
      addClient(payload);
    }
    setModalOpen(false);
  };

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.clients.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.pan.toLowerCase().includes(q) ||
        (c.gstin && c.gstin.toLowerCase().includes(q)) ||
        c.city.toLowerCase().includes(q);
      const matchesService =
        serviceFilter === "All" || c.services.includes(serviceFilter as ServiceType);
      const matchesStatus = statusFilter === "All" || c.status === statusFilter;
      return matchesQuery && matchesService && matchesStatus;
    });
  }, [state.clients, search, serviceFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Management CRM"
        subtitle="Manage client entities, tax registrations, assigned staff, and service retainers (fictional demo data)."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add New Client
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by business name, contact, demo PAN, GSTIN, city..."
              className="pl-9"
            />
          </div>
          <div className="md:col-span-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 shrink-0 text-ink-muted" />
              <Select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)}>
                <option value="All">All Service Types</option>
                {ALL_SERVICES.map((svc) => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="md:col-span-3">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Client Table */}
      <Card className="overflow-hidden">
        {filteredClients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No clients match your filters"
              description="Try clearing the search query or service filter, or onboard a new client."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setServiceFilter("All");
                    setStatusFilter("All");
                  }}
                >
                  Clear Filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-surface-border md:hidden">
              {filteredClients.map((client) => {
                const staff = state.staff.find((s) => s.id === client.assignedStaffId);
                const pendingCount = state.documents.filter(
                  (d) => d.clientId === client.id && (d.status === "Pending" || d.status === "Rejected")
                ).length;
                return (
                  <div key={client.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/clients/${client.id}`}
                          className="block truncate text-sm font-semibold text-navy-900 hover:text-brand-600"
                        >
                          {client.name}
                        </Link>
                        <div className="mt-0.5 text-xs text-ink-muted">
                          {client.contactPerson} • {client.city}
                        </div>
                      </div>
                      <Badge variant={statusToVariant(client.status)}>{client.status}</Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded bg-surface-bg px-2 py-0.5 font-mono text-ink-secondary">
                        {client.pan}
                      </span>
                      <Badge variant="navy">{client.clientType}</Badge>
                      {pendingCount > 0 ? (
                        <Badge variant="warning">{pendingCount} docs pending</Badge>
                      ) : (
                        <Badge variant="success">Docs clear</Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-surface-border pt-2.5 text-xs">
                      <div>
                        <span className="text-ink-muted">Staff: </span>
                        <span className="font-medium text-ink">{staff?.name.split(" ")[0] || "—"}</span>
                        <span className="mx-1.5 text-ink-muted">•</span>
                        <span className="tabular-nums font-semibold text-ink">
                          {formatINR(client.annualRetainer)}/yr
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/clients/${client.id}`}
                          className="rounded-md border border-surface-border px-2.5 py-1 text-[11px] font-medium text-brand-600"
                        >
                          Profile
                        </Link>
                        <button
                          onClick={() => openEditModal(client)}
                          className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100"
                          aria-label="Edit Client"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(client)}
                          className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                          aria-label="Delete Client"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border bg-surface-bg text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Client / Entity</th>
                  <th className="px-4 py-3">Demo PAN / GSTIN</th>
                  <th className="px-4 py-3">Services</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Pending Docs</th>
                  <th className="px-4 py-3">Retainer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredClients.map((client) => {
                  const staff = state.staff.find((s) => s.id === client.assignedStaffId);
                  const pendingCount = state.documents.filter(
                    (d) => d.clientId === client.id && (d.status === "Pending" || d.status === "Rejected")
                  ).length;

                  return (
                    <tr key={client.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/clients/${client.id}`}
                          className="font-semibold text-navy-900 hover:text-brand-600 hover:underline"
                        >
                          {client.name}
                        </Link>
                        <div className="mt-0.5 text-[11px] text-ink-muted">
                          {client.contactPerson} • {client.clientType} • {client.city}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-ink-secondary">
                        <div>{client.pan}</div>
                        {client.gstin && <div className="text-ink-muted">{client.gstin}</div>}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex max-w-[220px] flex-wrap gap-1">
                          {client.services.slice(0, 2).map((svc) => (
                            <Badge key={svc} variant="navy">
                              {svc}
                            </Badge>
                          ))}
                          {client.services.length > 2 && (
                            <Badge variant="neutral">+{client.services.length - 2}</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-ink">{staff?.name || "Unassigned"}</div>
                        <div className="text-[11px] text-ink-muted">{staff?.role}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        {pendingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                            <FileWarning className="h-3 w-3" />
                            {pendingCount} pending
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-700 font-medium">All clear</span>
                        )}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 font-semibold text-ink">
                        {formatINR(client.annualRetainer)}/yr
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusToVariant(client.status)}>{client.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/clients/${client.id}`}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100 hover:text-brand-600"
                            title="View 360° Profile"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => openEditModal(client)}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100 hover:text-ink"
                            title="Edit Client"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(client)}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Client"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>

      {/* Add / Edit Client Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingClient ? "Edit Client Profile" : "Add New Client"}
        subtitle="Fictional demo PAN/GSTIN identifiers are recommended for presentation."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Full Name / Business Name" required error={errors.name}>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Primary Contact Person" required error={errors.contactPerson}>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Demo PAN" required error={errors.pan}>
              <Input value={pan} onChange={(e) => setPan(e.target.value)} />
            </Field>
            <Field label="Demo GSTIN (Optional)">
              <Input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="27DEMOCL999A1Z5" />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Email" required error={errors.email}>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Phone / WhatsApp" required error={errors.phone}>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Field label="Address" required error={errors.address}>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </Field>
            </div>
            <Field label="City" required error={errors.city}>
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Client Type">
              <Select value={clientType} onChange={(e) => setClientType(e.target.value as ClientType)}>
                <option value="Private Limited">Private Limited</option>
                <option value="LLP">LLP</option>
                <option value="Partnership">Partnership</option>
                <option value="Proprietorship">Proprietorship</option>
                <option value="Individual / HUF">Individual / HUF</option>
                <option value="Trust / NGO">Trust / NGO</option>
              </Select>
            </Field>
            <Field label="Assigned Staff">
              <Select value={assignedStaffId} onChange={(e) => setAssignedStaffId(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={status} onChange={(e) => setStatus(e.target.value as ClientStatus)}>
                <option value="Active">Active</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </Field>
            <Field label="Annual Retainer (₹)">
              <Input
                type="number"
                value={annualRetainer}
                onChange={(e) => setAnnualRetainer(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Engaged Services">
            <div className="flex flex-wrap gap-1.5">
              {ALL_SERVICES.map((svc) => {
                const active = services.includes(svc);
                return (
                  <button
                    type="button"
                    key={svc}
                    onClick={() =>
                      setServices((prev) =>
                        prev.includes(svc) ? prev.filter((x) => x !== svc) : [...prev, svc]
                      )
                    }
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      active
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-surface-border bg-white text-ink-secondary hover:bg-slate-50"
                    }`}
                  >
                    {svc}
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label="Practice Notes">
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingClient ? "Save Changes" : "Create Client"}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Client Deletion"
        subtitle="This removes the client and linked demo records from local state."
        maxWidth="max-w-md"
      >
        <p className="text-sm text-ink-secondary">
          Are you sure you want to delete <strong className="text-ink">{deleteTarget?.name}</strong>? You can restore all sample records anytime via Reset Demo Data.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteTarget) deleteClient(deleteTarget.id);
              setDeleteTarget(null);
            }}
          >
            Delete Client
          </Button>
        </div>
      </Modal>
    </div>
  );
}
