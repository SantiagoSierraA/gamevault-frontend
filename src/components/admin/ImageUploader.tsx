"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GameCover } from "@/components/catalog/GameCover";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TrashIcon } from "@/components/ui/icons";
import { getUserMessage } from "@/lib/errors";
import { getServices } from "@/services";
import type { GameImage } from "@/types/catalog";

const MAX_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) return "El archivo debe ser una imagen (JPG, PNG, WebP…).";
  if (file.size > MAX_BYTES) return "La imagen no puede superar 5 MB.";
  return null;
}

interface ImageUploaderProps {
  gameId: number;
  gameTitle: string;
  initialImages: GameImage[];
}

export function ImageUploader({ gameId, gameTitle, initialImages }: ImageUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initialImages);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCover, setIsCover] = useState(initialImages.length === 0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<GameImage | null>(null);
  const [deleting, setDeleting] = useState(false);

  // La URL de previsualización ocupa memoria hasta que se revoca.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const pick = (next: File | null) => {
    setNotice(null);
    const problem = next ? validateImageFile(next) : null;
    setError(problem);
    setFile(next && !problem ? next : null);
    setPreview(next && !problem ? URL.createObjectURL(next) : null);
  };

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const image = await getServices().admin.uploadGameImage(gameId, file, isCover);
      setImages((current) => [...current.map((item) => (image.isCover ? { ...item, isCover: false } : item)), image]);
      setIsCover(false);
      pick(null);
      if (inputRef.current) inputRef.current.value = "";
      setNotice("Imagen subida.");
    } catch (caught) {
      setError(getUserMessage(caught));
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await getServices().admin.deleteGameImage(gameId, toDelete.id);
      setImages((current) => current.filter((item) => item.id !== toDelete.id));
      setNotice("Imagen eliminada.");
      setError(null);
    } catch (caught) {
      setError(getUserMessage(caught));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <section aria-labelledby={`${inputId}-title`} className="surface flex flex-col gap-5 p-5 sm:p-6">
      <h2 id={`${inputId}-title`} className="text-xl">
        Imágenes
      </h2>

      {images.length === 0 ? (
        <p className="text-sm text-fog-400">Este juego aún no tiene imágenes.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.id} className="flex flex-col gap-2">
              <div className="relative">
                <GameCover src={image.url} alt={`${gameTitle}, imagen ${index + 1}`} className="aspect-video w-full rounded-xl" />
                {image.isCover ? (
                  <span className="absolute left-2 top-2 rounded-full bg-night-900/85 px-2 py-0.5 text-xs text-ice-200">Portada</span>
                ) : null}
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon={<TrashIcon className="size-4" />}
                onClick={() => setToDelete(image)}
                aria-label={`Eliminar imagen ${index + 1}`}
                className="self-start"
              >
                Eliminar
              </Button>
            </li>
          ))}
        </ul>
      )}

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="flex flex-col gap-4 border-t border-night-700 pt-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-medium text-fog-200">
            Nueva imagen
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(event) => pick(event.target.files?.[0] ?? null)}
            aria-describedby={`${inputId}-hint`}
            className="text-sm text-fog-300 file:mr-3 file:rounded-lg file:border-0 file:bg-night-700 file:px-3 file:py-2 file:text-fog-100 hover:file:bg-night-600"
          />
          <p id={`${inputId}-hint`} className="text-xs text-fog-400">
            Formatos de imagen, hasta 5 MB.
          </p>
        </div>

        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL local del archivo elegido
          <img src={preview} alt="Previsualización de la imagen elegida" className="aspect-video w-full max-w-sm rounded-xl object-cover" />
        ) : null}

        <label className="flex items-center gap-3 text-sm text-fog-200">
          <input
            type="checkbox"
            checked={isCover}
            disabled={uploading}
            onChange={(event) => setIsCover(event.target.checked)}
            className="size-4 accent-brand-500"
          />
          Usar como portada
        </label>

        {uploading ? (
          // fetch no informa el avance de la subida: la barra es indeterminada.
          <div role="progressbar" aria-label="Subiendo imagen" className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-night-700">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-brand-400" />
          </div>
        ) : null}

        <Button onClick={upload} disabled={!file} loading={uploading} loadingText="Subiendo…" className="self-start">
          Subir imagen
        </Button>
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="¿Eliminar esta imagen?"
        description="Se quitará de la ficha del juego."
        confirmLabel="Eliminar"
        confirmVariant="danger"
        busy={deleting}
        busyLabel="Eliminando…"
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
