import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isSameMonth } from "date-fns";
import {
  CalendarPlus,
  Circle,
  Pencil,
  Plus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Client } from "../types";
import { fromDayISO, initials } from "../utils";
import { useApp } from "../store/AppProvider";
import { CLIENT_STATUS_LABEL, isOperational, normalizeStatus } from "../health";
import { HealthPill, PinButton, StatusChip } from "../components/ClientHealth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import AdminLayout from "../components/AdminLayout";
import ClientFormDialog from "../components/ClientFormDialog";
import ShareLink from "../components/ShareLink";
import EmptyState from "../components/EmptyState";

export default function DashboardPage() {
  const { clients, calendars, posts, getCalendarByClient, postsForCalendar, updateClient } =
    useApp();
  const navigate = useNavigate();

  const [newOpen, setNewOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("operational");
  const [segmentFilter, setSegmentFilter] = useState<string>("all");

  const segments = useMemo(
    () => [...new Set(clients.map((c) => c.segment).filter(Boolean) as string[])].sort(),
    [clients],
  );

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients
      .filter((c) => {
        const status = normalizeStatus(c);
        if (statusFilter === "operational" && !isOperational(status)) return false;
        if (!["operational", "all"].includes(statusFilter) && status !== statusFilter)
          return false;
        if (segmentFilter !== "all" && (c.segment ?? "") !== segmentFilter) return false;
        if (q && !`${c.name} ${c.handle ?? ""} ${c.segment ?? ""}`.toLowerCase().includes(q))
          return false;
        return true;
      })
      .sort(
        (a, b) =>
          // pinned first, then operational, then by name
          Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
          Number(isOperational(normalizeStatus(b))) -
            Number(isOperational(normalizeStatus(a))) ||
          a.name.localeCompare(b.name),
      );
  }, [clients, query, statusFilter, segmentFilter]);

  const stats = useMemo(() => {
    const now = new Date();
    const active = posts.filter((p) => p.status !== "deleted");
    const thisMonth = active.filter((p) => isSameMonth(fromDayISO(p.date), now));
    return {
      clients: clients.length,
      activeClients: clients.filter((c) => normalizeStatus(c) === "active").length,
      monthPosts: thisMonth.length,
      published: active.filter((p) => p.status === "published").length,
    };
  }, [clients, posts]);

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="ds-h1">Clientes</h1>
          <p className="ds-small mt-1">
            Gerencie os calendários editoriais de cada cliente.
          </p>
        </div>
        {/* §6: um único botão primário nesta área. Os dos cards são secundários. */}
        <Button onClick={() => setNewOpen(true)} className="h-9 gap-2 rounded-sm">
          <Plus className="h-4 w-4" /> Novo cliente
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Clientes" value={stats.clients} />
        <StatCard label="Ativos" value={stats.activeClients} />
        <StatCard label="Posts no mês" value={stats.monthPosts} />
        <StatCard label="Publicados" value={stats.published} />
      </div>

      {/* Filters */}
      {clients.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente..."
            className="h-9 w-full rounded-sm sm:w-56"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-auto min-w-[168px] rounded-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="operational">Ativos e pausados</SelectItem>
              <SelectItem value="all">Todas as situações</SelectItem>
              {(["active", "paused", "ended", "archived"] as const).map((s) => (
                <SelectItem key={s} value={s}>
                  {CLIENT_STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {segments.length > 0 && (
            <Select value={segmentFilter} onValueChange={setSegmentFilter}>
              <SelectTrigger className="h-9 w-auto min-w-[168px] rounded-sm">
                <SelectValue placeholder="Segmento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os segmentos</SelectItem>
                {segments.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <span className="ds-small ds-num">
            {sorted.length} de {clients.length}
          </span>
        </div>
      )}

      {/* Client grid */}
      {clients.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10" />}
          title="Nenhum cliente ainda"
          description="Crie seu primeiro cliente para começar a montar o calendário editorial."
          action={
            <Button onClick={() => setNewOpen(true)} className="h-9 gap-2 rounded-sm">
              <Plus className="h-4 w-4" /> Criar cliente
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((client) => {
            const cal = getCalendarByClient(client.id);
            if (!cal) return null;
            const clientPosts = postsForCalendar(cal.id);
            const upcoming = [...clientPosts]
              .filter((p) => p.date >= new Date().toISOString().slice(0, 10))
              .sort((a, b) => a.date.localeCompare(b.date))[0];

            return (
              <div
                key={client.id}
                className={cn(
                  // §4: raio de 10px e borda de 1px definem o card. Sem sombra.
                  "group flex flex-col overflow-hidden rounded-lg border border-border bg-card",
                  "transition-colors duration-fast hover:border-brand/40",
                  // §6: o card do cliente fixado é maior, para a grade não ser
                  // uma repetição infinita do mesmo bloco.
                  client.pinned && "sm:col-span-2",
                )}
              >
                {/* §6: barra de cliente fina, 3px */}
                <div className="h-[3px] w-full" style={{ backgroundColor: client.color }} />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start gap-3">
                    <Avatar client={client} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="ds-h3 min-w-0 flex-1 truncate">
                          {client.name}
                        </h3>
                        <StatusChip client={client} />
                      </div>
                      <p className="ds-small truncate">
                        {[client.handle, client.segment].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                    <PinButton
                      pinned={Boolean(client.pinned)}
                      onToggle={() =>
                        updateClient(client.id, { pinned: !client.pinned }).catch(() => undefined)
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-sm text-muted-foreground opacity-0 transition-opacity duration-fast group-hover:opacity-100"
                      onClick={() => setEditClient(client)}
                      title="Editar cliente"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="ds-small mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <HealthPill posts={clientPosts} client={client} />
                    <span className="inline-flex items-center gap-1.5">
                      <Circle className="h-3 w-3" style={{ color: client.color }} />
                      {clientPosts.length} {clientPosts.length === 1 ? "post" : "posts"}
                    </span>
                    {upcoming && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Próx.: {upcoming.date.slice(8, 10)}/{upcoming.date.slice(5, 7)}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="h-9 flex-1 rounded-sm border-border-strong"
                      size="sm"
                      onClick={() => navigate(`/app/calendars/${cal.id}`)}
                    >
                      Abrir calendário
                    </Button>
                    <ShareLink token={cal.shareToken} compact />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ClientFormDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onCreated={({ calendarId }) => navigate(`/app/calendars/${calendarId}`)}
      />
      <ClientFormDialog
        open={Boolean(editClient)}
        onOpenChange={(o) => !o && setEditClient(null)}
        client={editClient ?? undefined}
      />
    </AdminLayout>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="ds-display ds-num">{value}</p>
      <p className="ds-label mt-1 text-ink-muted">{label}</p>
    </div>
  );
}

function Avatar({ client }: { client: Client }) {
  if (client.logoUrl) {
    return (
      <img
        src={client.logoUrl}
        alt={client.name}
        className="h-10 w-10 shrink-0 rounded-sm object-cover"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
    );
  }
  return (
    <div
      className="ds-label flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-white"
      style={{ backgroundColor: client.color }}
    >
      {initials(client.name)}
    </div>
  );
}
