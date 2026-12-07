"use client";

import { useState } from "react";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RefreshIcon, TagIcon, TrashIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useAdminCategories } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { getServices } from "@/services";
import type { AdminCategory } from "@/types/admin";

export function CategoriesView() {
  const [version, setVersion] = useState(0);
  const categories = useAdminCategories(version);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [toDelete, setToDelete] = useState<AdminCategory | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  // Cambia tras crear para dejar el formulario vacío.
  const [formKey, setFormKey] = useState(0);

  const done = (text: string) => {
    setFeedback({ tone: "success", text });
    setVersion((current) => current + 1);
  };

  const run = async (category: AdminCategory, action: "delete" | "restore") => {
    setBusyId(category.id);
    setFeedback(null);
    try {
      if (action === "delete") await getServices().admin.deleteCategory(category.id);
      else await getServices().admin.restoreCategory(category.id);
      if (editing?.id === category.id) setEditing(null);
      done(action === "delete" ? `${category.name} se eliminó. Puedes restaurarla.` : `${category.name} se restauró.`);
    } catch (error) {
      setFeedback({ tone: "error", text: getUserMessage(error) });
    } finally {
      setBusyId((current) => (current === category.id ? null : current));
      setToDelete(null);
    }
  };

  let content;
  if (categories.status === "loading" || categories.status === "idle") {
    content = <LoadingState label="Cargando categorías…" />;
  } else if (categories.status === "error" || !categories.data) {
    content = (
      <ErrorState
        title="No pudimos cargar las categorías"
        description={getUserMessage(categories.error)}
        requestId={categories.error?.requestId}
        onRetry={categories.reload}
      />
    );
  } else if (categories.data.length === 0) {
    content = (
      <EmptyState
        icon={<TagIcon className="size-7 text-ice-300" />}
        title="Aún no hay categorías"
        description="Crea la primera con el formulario."
      />
    );
  } else {
    content = (
      <ul className="flex flex-col gap-3">
        {categories.data.map((category) => {
          const busy = busyId === category.id;
          return (
            <li key={category.id} className="surface flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
              <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
                <span className="font-semibold text-fog-50">{category.name}</span>
                <span className="text-sm text-fog-400">{category.slug}</span>
                {category.description ? <p className="text-sm text-fog-300">{category.description}</p> : null}
              </div>
              <StatusBadge tone={category.deletedAt ? "danger" : "ok"}>
                {category.deletedAt ? "Eliminada" : "Activa"}
              </StatusBadge>
              <div className="flex gap-2">
                {category.deletedAt ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busy}
                    loadingText="Restaurando…"
                    icon={<RefreshIcon className="size-4" />}
                    onClick={() => run(category, "restore")}
                    aria-label={`Restaurar ${category.name}`}
                  >
                    Restaurar
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => {
                        setFeedback(null);
                        setEditing(category);
                      }}
                      aria-label={`Editar ${category.name}`}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy}
                      icon={<TrashIcon className="size-4" />}
                      onClick={() => setToDelete(category)}
                      aria-label={`Eliminar ${category.name}`}
                    >
                      Eliminar
                    </Button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Categorías</h1>
        <p className="text-fog-300">Las eliminadas dejan de verse en la tienda y se pueden restaurar.</p>
      </header>
      {feedback ? <Alert tone={feedback.tone}>{feedback.text}</Alert> : null}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-3">{content}</div>
        <CategoryForm
          key={editing ? `edit-${editing.id}` : `new-${formKey}`}
          category={editing}
          onCancel={editing ? () => setEditing(null) : undefined}
          onSave={async (input) => {
            setFeedback(null);
            if (editing) {
              await getServices().admin.updateCategory(editing.id, input);
              setEditing(null);
              done(`${input.name} se actualizó.`);
            } else {
              await getServices().admin.createCategory(input);
              setFormKey((current) => current + 1);
              done(`${input.name} se creó.`);
            }
          }}
        />
      </div>
      <ConfirmDialog
        open={toDelete !== null}
        title={`¿Eliminar ${toDelete?.name ?? "la categoría"}?`}
        description="Dejará de verse en la tienda y en los filtros. Podrás restaurarla desde esta lista."
        confirmLabel="Eliminar"
        confirmVariant="danger"
        busy={toDelete !== null && busyId === toDelete.id}
        busyLabel="Eliminando…"
        onConfirm={() => toDelete && run(toDelete, "delete")}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
