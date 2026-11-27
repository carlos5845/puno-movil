"use client";

import { useMemo, useState } from "react";
import { flexRender, type SortingState } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import {
  ArrowUpDown,
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Phone,
  Search,
  Sparkles,
} from "lucide-react";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AIClassificationBadge } from "@/features/ai";
import { RegionMap } from "@/features/map";
import {
  INCIDENT_STATUS_LABELS,
  LOST_ITEM_STATUS_LABELS,
  REPORT_STATUS_LABELS,
  SEVERITY_LABELS,
  type AnyStatus,
} from "@/lib/constants";
import type {
  Incident,
  IncidentStatus,
  LostItemStatus,
  ReportStatus,
  Route,
  Severity,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  exportInboxToCsv,
  formatRelativeTimeEs,
  type InboxRecordKind,
  type UnifiedInboxItem,
} from "./lib/aggregations";

type AdminInboxTabProps = {
  items: UnifiedInboxItem[];
  routes: Route[];
  updatingId: string | null;
  onUpdateStatus: (
    item: UnifiedInboxItem,
    nextStatus: IncidentStatus | ReportStatus | LostItemStatus,
  ) => Promise<void>;
};

const INCIDENT_STATUSES: IncidentStatus[] = [
  "reportado",
  "en_atencion",
  "resuelto",
];
const REPORT_STATUSES: ReportStatus[] = [
  "pendiente",
  "en_atencion",
  "resuelto",
  "descartado",
];
const LOST_STATUSES: LostItemStatus[] = [
  "pendiente",
  "encontrado",
  "en_coordinacion",
  "devuelto",
];

export function AdminInboxTab({
  items,
  routes,
  updatingId,
  onUpdateStatus,
}: AdminInboxTabProps) {
  const [kindFilter, setKindFilter] = useState<InboxRecordKind | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (severityFilter !== "all" && item.severity !== severityFilter) {
        return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const haystack =
          `${item.id} ${item.kindLabel} ${item.categoryLabel} ${item.vehicleCode} ${item.routeCode} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, kindFilter, query, severityFilter, statusFilter]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId],
  );

  const columns = useMemo<LegacyColumnDef<UnifiedInboxItem>[]>(
    () => [
      {
        accessorKey: "kindLabel",
        header: "Tipo",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {row.original.isLiveNew ? (
              <span
                className="size-2 rounded-full bg-red-600"
                title="Nuevo en vivo"
              />
            ) : null}
            <Badge variant="outline" className="text-[11px]">
              {row.original.kindLabel}
            </Badge>
          </div>
        ),
      },
      {
        accessorKey: "categoryLabel",
        header: "Categoría / Tipo",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.categoryLabel}
          </span>
        ),
      },
      {
        accessorKey: "severityRank",
        header: "Gravedad",
        cell: ({ row }) => <SeverityBadge severity={row.original.severity} />,
      },
      {
        accessorKey: "vehicleCode",
        header: "Unidad",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.vehicleCode}</span>
        ),
      },
      {
        accessorKey: "routeCode",
        header: "Ruta",
        cell: ({ row }) => (
          <span className="text-xs font-semibold">{row.original.routeCode}</span>
        ),
      },
      {
        accessorKey: "description",
        header: "Descripción",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {row.original.photoUrl ? (
              <span
                title="Incluye foto de evidencia"
                className="inline-flex shrink-0 items-center text-primary"
              >
                <Camera className="size-3.5" aria-hidden="true" />
              </span>
            ) : null}
            <p className="max-w-[230px] truncate text-xs text-muted-foreground">
              {row.original.description}
            </p>
          </div>
        ),
      },
      {
        id: "ai",
        header: "IA",
        cell: ({ row }) =>
          row.original.ai ? (
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <Sparkles className="size-3 text-primary" aria-hidden="true" />
              {Math.round(row.original.ai.confidence * 100)} %
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => (
          <StatusBadge status={row.original.status as AnyStatus} />
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Hace",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatRelativeTimeEs(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  const table = useLegacyTable({
    data: filteredItems,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageIndex: 0, pageSize: 10 },
    },
  });

  function handleExportCsv() {
    const csv = exportInboxToCsv(filteredItems);
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `punomovil-bandeja-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const miniMapIncident = useMemo<Incident[] | null>(() => {
    if (
      !selectedItem ||
      selectedItem.kind !== "incidente" ||
      selectedItem.lat === undefined ||
      selectedItem.lng === undefined
    ) {
      return null;
    }
    return [
      {
        id: selectedItem.id,
        routeId: selectedItem.routeId,
        vehicleId: selectedItem.vehicleId,
        type: "bloqueo",
        description: selectedItem.description,
        lat: selectedItem.lat,
        lng: selectedItem.lng,
        severity: selectedItem.severity,
        status: selectedItem.status as IncidentStatus,
        source: "conductor",
        createdAt: selectedItem.createdAt,
      },
    ];
  }, [selectedItem]);

  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-4">
      {/* Filtros de bandeja + Exportar CSV */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Buscar en bandeja"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar unidad, ruta o descripción..."
            className="h-10 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Filtrar por tipo de registro"
          value={kindFilter}
          onChange={(e) =>
            setKindFilter(e.target.value as InboxRecordKind | "all")
          }
          className="h-10 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
        >
          <option value="all">Todos los tipos</option>
          <option value="incidente">Incidentes</option>
          <option value="reporte">Reportes</option>
          <option value="objeto">Objetos olvidados</option>
        </select>

        <select
          aria-label="Filtrar por gravedad"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as Severity | "all")}
          className="h-10 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
        >
          <option value="all">Todas las gravedades</option>
          {(["critica", "alta", "media", "baja"] as Severity[]).map((sev) => (
            <option key={sev} value={sev}>
              {SEVERITY_LABELS[sev]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
        >
          <option value="all">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="reportado">Reportado</option>
          <option value="en_atencion">En atención</option>
          <option value="encontrado">Encontrado</option>
          <option value="en_coordinacion">En coordinación</option>
          <option value="resuelto">Resuelto</option>
          <option value="devuelto">Devuelto</option>
          <option value="descartado">Descartado</option>
        </select>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          className="h-10 gap-1.5"
        >
          <Download className="size-4" aria-hidden="true" />
          Exportar CSV ({filteredItems.length})
        </Button>
      </div>

      {/* Tabla Desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-xs">
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <ArrowUpDown
                          className="size-3 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No hay registros que coincidan con los filtros seleccionados.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => setSelectedItemId(row.original.id)}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-muted/60",
                    row.original.isLiveNew && "bg-amber-50/70",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Tarjetas Mobile */}
      <div className="space-y-2.5 md:hidden">
        {rows.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center text-xs text-muted-foreground">
              Sin registros para estos filtros.
            </CardContent>
          </Card>
        ) : (
          rows.map((row) => {
            const item = row.original;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setSelectedItemId(item.id)}
                className="block w-full text-left"
              >
                <Card
                  className={cn(
                    "transition-colors hover:border-primary/60",
                    item.isLiveNew && "border-amber-400 bg-amber-50/50",
                  )}
                >
                  <CardContent className="space-y-2 p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline">{item.kindLabel}</Badge>
                        <span className="font-bold text-foreground">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <SeverityBadge severity={item.severity} />
                    </div>
                    <p className="line-clamp-2 text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[11px] text-foreground">
                        {item.vehicleCode} · {item.routeCode}
                      </span>
                      <StatusBadge status={item.status as AnyStatus} />
                    </div>
                  </CardContent>
                </Card>
              </button>
            );
          })
        )}
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Página {table.getState().pagination.pageIndex + 1} de{" "}
          {Math.max(1, table.getPageCount())} ({filteredItems.length} registros)
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Anterior
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Siguiente
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Panel lateral de detalle */}
      <Sheet
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItemId(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto px-5 py-6 sm:max-w-lg"
        >
          {selectedItem ? (
            <div className="space-y-4">
              <SheetHeader className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{selectedItem.kindLabel}</Badge>
                  <SeverityBadge severity={selectedItem.severity} />
                  <StatusBadge status={selectedItem.status as AnyStatus} />
                </div>
                <SheetTitle>{selectedItem.categoryLabel}</SheetTitle>
                <SheetDescription>
                  ID: {selectedItem.id} ·{" "}
                  {formatRelativeTimeEs(selectedItem.createdAt)}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3.5 text-sm">
                <p className="text-foreground">{selectedItem.description}</p>
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-muted-foreground">
                  <span>
                    Unidad:{" "}
                    <strong className="text-foreground">
                      {selectedItem.vehicleCode}
                    </strong>
                  </span>
                  <span>
                    Ruta:{" "}
                    <strong className="text-foreground">
                      {selectedItem.routeCode} ({selectedItem.routeName})
                    </strong>
                  </span>
                </div>
              </div>

              {selectedItem.ai ? (
                <AIClassificationBadge classification={selectedItem.ai} />
              ) : null}

              {/* Contacto solo para objetos olvidados */}
              {selectedItem.kind === "objeto" && selectedItem.contact ? (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-950">
                  <Phone
                    className="size-4 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Contacto del pasajero: {selectedItem.contact}</span>
                </div>
              ) : null}

              {/* Foto de evidencia */}
              {selectedItem.photoUrl ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    Foto de evidencia
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedItem.photoUrl}
                    alt="Evidencia adjunta"
                    className="max-h-56 w-full rounded-lg border border-border object-cover"
                  />
                </div>
              ) : null}

              {/* Mini mapa para incidentes */}
              {miniMapIncident ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    Ubicación reportada
                  </p>
                  <RegionMap
                    routes={
                      selectedItem.routeId
                        ? routes.filter((r) => r.id === selectedItem.routeId)
                        : routes
                    }
                    incidents={miniMapIncident}
                    focus={{
                      lng: selectedItem.lng as number,
                      lat: selectedItem.lat as number,
                      zoom: 13.5,
                    }}
                    showStops={false}
                    className="h-48"
                  />
                </div>
              ) : null}

              {/* Botones para cambiar estado */}
              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Actualizar estado
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.kind === "incidente"
                    ? INCIDENT_STATUSES.map((st) => (
                        <Button
                          key={st}
                          type="button"
                          size="sm"
                          variant={
                            selectedItem.status === st ? "default" : "outline"
                          }
                          disabled={
                            updatingId === selectedItem.id ||
                            selectedItem.status === st
                          }
                          onClick={() => void onUpdateStatus(selectedItem, st)}
                        >
                          {INCIDENT_STATUS_LABELS[st]}
                        </Button>
                      ))
                    : selectedItem.kind === "reporte"
                      ? REPORT_STATUSES.map((st) => (
                          <Button
                            key={st}
                            type="button"
                            size="sm"
                            variant={
                              selectedItem.status === st ? "default" : "outline"
                            }
                            disabled={
                              updatingId === selectedItem.id ||
                              selectedItem.status === st
                            }
                            onClick={() =>
                              void onUpdateStatus(selectedItem, st)
                            }
                          >
                            {REPORT_STATUS_LABELS[st]}
                          </Button>
                        ))
                      : LOST_STATUSES.map((st) => (
                          <Button
                            key={st}
                            type="button"
                            size="sm"
                            variant={
                              selectedItem.status === st ? "default" : "outline"
                            }
                            disabled={
                              updatingId === selectedItem.id ||
                              selectedItem.status === st
                            }
                            onClick={() =>
                              void onUpdateStatus(selectedItem, st)
                            }
                          >
                            {LOST_ITEM_STATUS_LABELS[st]}
                          </Button>
                        ))}
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
