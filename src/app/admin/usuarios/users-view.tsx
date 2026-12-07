"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/catalog/Pagination";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { inputClasses } from "@/components/ui/TextField";
import { useAdminUsers } from "@/hooks/use-admin";
import { useSession } from "@/hooks/use-session";
import { validateSuspendReason } from "@/lib/admin-validators";
import { cn } from "@/lib/cn";
import { getUserMessage } from "@/lib/errors";
import { formatDateTime, pluralize } from "@/lib/format";
import { getServices } from "@/services";
import type { AdminUser } from "@/types/admin";

const PAGE_SIZE = 10;
const STATES = { todas: null, activas: false, suspendidas: true } as const;
type StateFilter = keyof typeof STATES;
const ROLES = { todos: null, user: "user", admin: "admin" } as const;
type RoleFilter = keyof typeof ROLES;

function usersHref(state: StateFilter, role: RoleFilter, page: number): string {
  const params = new URLSearchParams();
  if (state !== "todas") params.set("estado", state);
  if (role !== "todos") params.set("rol", role);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/usuarios?${query}` : "/admin/usuarios";
}

export function UsersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterId = useId();
  const { user: me } = useSession();
  const stateParam = searchParams.get("estado");
  const state: StateFilter = stateParam && stateParam in STATES ? (stateParam as StateFilter) : "todas";
  const roleParam = searchParams.get("rol");
  const role: RoleFilter = roleParam && roleParam in ROLES ? (roleParam as RoleFilter) : "todos";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "", 10) || 1);
  const [version, setVersion] = useState(0);
  const users = useAdminUsers(
    { page, size: PAGE_SIZE, role: ROLES[role], isSuspended: STATES[state] },
    version,
  );
  const [toSuspend, setToSuspend] = useState<AdminUser | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | undefined>();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const openSuspend = (user: AdminUser) => {
    setFeedback(null);
    setReason("");
    setReasonError(undefined);
    setToSuspend(user);
  };

  const suspend = async () => {
    if (!toSuspend) return;
    const problem = validateSuspendReason(reason);
    setReasonError(problem);
    if (problem) return;
    setBusyId(toSuspend.id);
    try {
      await getServices().admin.suspendUser(toSuspend.id, reason.trim());
      setFeedback({ tone: "success", text: `La cuenta de ${toSuspend.fullName} quedó suspendida. Ya no puede iniciar sesión.` });
      setVersion((current) => current + 1);
    } catch (error) {
      setFeedback({ tone: "error", text: getUserMessage(error) });
    } finally {
      setBusyId((current) => (current === toSuspend.id ? null : current));
      setToSuspend(null);
    }
  };

  const reactivate = async (user: AdminUser) => {
    setBusyId(user.id);
    setFeedback(null);
    try {
      await getServices().admin.reactivateUser(user.id);
      setFeedback({ tone: "success", text: `La cuenta de ${user.fullName} se reactivó.` });
      setVersion((current) => current + 1);
    } catch (error) {
      setFeedback({ tone: "error", text: getUserMessage(error) });
    } finally {
      setBusyId((current) => (current === user.id ? null : current));
    }
  };

  const data = users.data;
  let content;
  if (users.status === "loading" || users.status === "idle") {
    content = <LoadingState label="Cargando usuarios…" />;
  } else if (users.status === "error" || !data) {
    content = (
      <ErrorState
        title="No pudimos cargar los usuarios"
        description={getUserMessage(users.error)}
        requestId={users.error?.requestId}
        onRetry={users.reload}
      />
    );
  } else if (data.items.length === 0) {
    content = (
      <EmptyState
        icon={<UserIcon className="size-7 text-ice-300" />}
        title="Sin usuarios"
        description="Ninguna cuenta coincide con los filtros."
      />
    );
  } else {
    content = (
      <>
        <p className="text-sm text-fog-300" aria-live="polite">
          {pluralize(data.total, "cuenta", "cuentas")}
        </p>
        <ul className="flex flex-col gap-3">
          {data.items.map((user) => {
            const busy = busyId === user.id;
            const isMe = me?.id === user.id;
            return (
              <li key={user.id} className="surface flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
                  <span className="font-semibold text-fog-50">
                    {user.fullName}
                    {isMe ? <span className="ml-2 text-sm font-normal text-fog-400">(tu cuenta)</span> : null}
                  </span>
                  <span className="break-all text-sm text-fog-400">{user.email}</span>
                  <span className="text-sm text-fog-400">
                    {user.role === "admin" ? "Administrador" : "Cliente"} ·{" "}
                    {user.isVerified ? "Verificada" : "Sin verificar"} · desde {formatDateTime(user.createdAt)}
                  </span>
                  {user.isSuspended ? (
                    <p className="text-sm text-danger-300">
                      Suspendida{user.suspendedAt ? ` el ${formatDateTime(user.suspendedAt)}` : ""}
                      {user.suspensionReason ? `: ${user.suspensionReason}` : "."}
                    </p>
                  ) : null}
                </div>
                <StatusBadge tone={user.isSuspended ? "danger" : "ok"}>
                  {user.isSuspended ? "Suspendida" : "Activa"}
                </StatusBadge>
                {user.isSuspended ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busy}
                    loadingText="Reactivando…"
                    onClick={() => reactivate(user)}
                    aria-label={`Reactivar a ${user.fullName}`}
                  >
                    Reactivar
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => openSuspend(user)}
                    aria-label={`Suspender a ${user.fullName}`}
                  >
                    Suspender
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <Pagination page={data.page} pages={data.pages} hrefForPage={(target) => usersHref(state, role, target)} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Usuarios</h1>
        <p className="text-fog-300">Una cuenta suspendida no puede iniciar sesión hasta que se reactive.</p>
      </header>
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${filterId}-estado`} className="text-sm font-medium text-fog-200">
            Estado
          </label>
          <select
            id={`${filterId}-estado`}
            value={state}
            onChange={(event) => router.push(usersHref(event.target.value as StateFilter, role, 1))}
            className={cn(inputClasses, "border-night-600")}
          >
            <option value="todas">Todas</option>
            <option value="activas">Activas</option>
            <option value="suspendidas">Suspendidas</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${filterId}-rol`} className="text-sm font-medium text-fog-200">
            Rol
          </label>
          <select
            id={`${filterId}-rol`}
            value={role}
            onChange={(event) => router.push(usersHref(state, event.target.value as RoleFilter, 1))}
            className={cn(inputClasses, "border-night-600")}
          >
            <option value="todos">Todos</option>
            <option value="user">Clientes</option>
            <option value="admin">Administradores</option>
          </select>
        </div>
      </div>
      {feedback ? <Alert tone={feedback.tone}>{feedback.text}</Alert> : null}
      {content}
      <ConfirmDialog
        open={toSuspend !== null}
        title={`¿Suspender a ${toSuspend?.fullName ?? "esta cuenta"}?`}
        description="No podrá iniciar sesión hasta que la reactives. El motivo queda registrado."
        confirmLabel="Suspender"
        confirmVariant="danger"
        busy={toSuspend !== null && busyId === toSuspend.id}
        busyLabel="Suspendiendo…"
        onConfirm={suspend}
        onCancel={() => setToSuspend(null)}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${filterId}-motivo`} className="text-sm font-medium text-fog-200">
            Motivo <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={`${filterId}-motivo`}
            rows={3}
            value={reason}
            required
            onChange={(event) => setReason(event.target.value)}
            aria-invalid={reasonError ? true : undefined}
            aria-describedby={reasonError ? `${filterId}-motivo-error` : undefined}
            className={cn(inputClasses, reasonError ? "border-danger-300/80" : "border-night-600")}
          />
          {reasonError ? (
            <p id={`${filterId}-motivo-error`} className="text-sm text-danger-300">
              {reasonError}
            </p>
          ) : null}
        </div>
      </ConfirmDialog>
    </div>
  );
}
