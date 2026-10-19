"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useConfirm } from "@/hooks/useConfirm";
import { awardReference } from "@/lib/award-reference";
import { AWARD_PHOTO_BUCKET, awardImageExtension, awardOverrideUrl, awardPhotoError } from "@/lib/award-photo-upload";
import AwardVisual from "@/components/awards/AwardVisual";
import type { Award, AwardPhoto } from "@/types";

const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const buttonClass = "px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-default";

type Props = { award: Award; onChange: (award: Award) => void; onClose: () => void };

export default function AwardImagesEditor({ award, onChange, onClose }: Props) {
  const [supabase] = useState(createClient);
  const { confirm, modal } = useConfirm();
  const [photos, setPhotos] = useState<AwardPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [override, setOverride] = useState(award.image_override_url ?? "");
  const uploadRef = useRef<HTMLInputElement>(null);
  const overrideRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("award_photos").select("*").eq("award_id", award.id).order("display_order").order("created_at");
    if (error) throw error;
    setPhotos(data ?? []);
  }, [award.id, supabase]);

  useEffect(() => {
    let active = true;
    // A keyed editor is mounted for each award; ignore a late response after closing it.
    Promise.resolve(supabase.from("award_photos").select("*").eq("award_id", award.id).order("display_order").order("created_at")).then(({ data, error }) => {
      if (!active) return;
      if (error) setError(awardPhotoError(error));
      else setPhotos(data ?? []);
      setLoading(false);
    }).catch((err: unknown) => {
      if (active) { setError(awardPhotoError(err)); setLoading(false); }
    });
    return () => { active = false; };
  }, [award.id, supabase]);

  async function run(operation: () => Promise<void>, success: string) {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try { await operation(); setNotice(success); }
    catch (err) { setError(awardPhotoError(err)); }
    finally { setBusy(false); }
  }

  async function patchOverride(value: string | null) {
    const { data, error } = await supabase.from("awards").update({ image_override_url: value }).eq("id", award.id).select("*").single();
    if (error) throw error;
    onChange(data as Award);
    setOverride(value ?? "");
  }

  async function uploadFile(file: File, kind: "override" | "photo") {
    const extension = awardImageExtension(file);
    const path = `${award.id}/${kind}-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(AWARD_PHOTO_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from(AWARD_PHOTO_BUCKET).getPublicUrl(path);
    return { path, publicUrl };
  }

  async function cleanupFailedUpload(path: string, originalError: unknown): Promise<never> {
    const { error } = await supabase.storage.from(AWARD_PHOTO_BUCKET).remove([path]);
    if (error) throw new Error(`${awardPhotoError(originalError)} Upload cleanup also failed: ${error.message}`);
    throw originalError;
  }

  async function addPhotos(files: File[]) {
    if (!files.length) return;
    if (files.length > 8) throw new Error("Choose up to 8 photos at a time.");
    files.forEach(awardImageExtension);
    // Read the persisted order so another editor's recent upload is not overwritten.
    const { data: last, error: orderError } = await supabase.from("award_photos").select("display_order").eq("award_id", award.id).order("display_order", { ascending: false }).limit(1);
    if (orderError) throw orderError;
    let nextOrder = (last?.[0]?.display_order ?? -1) + 1;
    let added = 0;
    let failure: unknown = null;
    try {
      for (const file of files) {
        const uploaded = await uploadFile(file, "photo");
        const { error } = await supabase.from("award_photos").insert({ award_id: award.id, image_url: uploaded.publicUrl, storage_path: uploaded.path, caption_en: "", caption_tr: "", display_order: nextOrder++, is_published: true });
        if (error) await cleanupFailedUpload(uploaded.path, error);
        added++;
      }
    } catch (err) {
      failure = added ? new Error(`${added} photo${added === 1 ? " was" : "s were"} saved before the upload stopped. ${awardPhotoError(err)}`) : err;
    }
    try { await load(); } catch (reloadError) { if (!failure) failure = reloadError; }
    if (failure) throw failure;
  }

  async function updatePhoto(photo: AwardPhoto, values: Partial<Pick<AwardPhoto, "caption_en" | "caption_tr" | "is_published">>) {
    const { data, error } = await supabase.from("award_photos").update(values).eq("id", photo.id).eq("award_id", award.id).select("*").single();
    if (error) throw error;
    setPhotos((previous) => previous.map((item) => item.id === photo.id ? data as AwardPhoto : item));
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    const reordered = [...photos];
    [reordered[index], reordered[index + direction]] = [reordered[index + direction], reordered[index]];
    const results = await Promise.all(reordered.map((photo, display_order) => supabase.from("award_photos").update({ display_order }).eq("id", photo.id).eq("award_id", award.id).select("id").single()));
    const failed = results.find((result) => result.error);
    if (failed?.error) {
      const rollbacks = await Promise.all(photos.map((photo) => supabase.from("award_photos").update({ display_order: photo.display_order }).eq("id", photo.id).eq("award_id", award.id).select("id").single()));
      await load();
      if (rollbacks.some((result) => result.error)) throw new Error("Photo order could only be partly restored. The saved order has been reloaded; retry the move.");
      throw failed.error;
    }
    await load();
  }

  async function removePhoto(photo: AwardPhoto) {
    if (!(await confirm({ title: "Delete team photo", message: "Permanently delete this photo from the award gallery? This cannot be undone." }))) return;
    await run(async () => {
      const { error } = await supabase.from("award_photos").delete().eq("id", photo.id).eq("award_id", award.id).select("id").single();
      if (error) throw error;
      setPhotos((previous) => previous.filter((item) => item.id !== photo.id));
      // Never remove the object until its database record was successfully deleted.
      const { error: storageError } = await supabase.storage.from(AWARD_PHOTO_BUCKET).remove([photo.storage_path]);
      if (storageError) throw new Error(`The gallery photo was deleted, but its stored file could not be removed: ${storageError.message}`);
    }, "Team photo deleted.");
  }

  return <section id="award-images-editor" className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
    <div className="flex items-start justify-between gap-4 mb-5">
      <div><h2 className="text-base font-semibold text-gray-900">Images & photos</h2><p className="text-sm text-gray-500 mt-1">{award.title_en} · {award.year} · {award.event_en}</p></div>
      <button className={buttonClass} disabled={busy} onClick={onClose}>Close</button>
    </div>
    {error && <p role="alert" className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
    {notice && <p role="status" className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">{notice}</p>}
    <fieldset disabled={busy} className="min-w-0 disabled:opacity-70">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Award image</h3>
          <div className="flex items-center gap-4 mb-4">
            <AwardVisual award={award} reference={awardReference(award)} manual={Boolean(award.image_override_url)} large />
            <div className="text-xs text-gray-500 leading-relaxed"><p className="font-medium text-gray-700">{award.image_override_url ? "Manual override" : "Automatic image"}</p><p>Automatic images follow the award name, event level and year. A manual override takes priority.</p></div>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); void run(async () => patchOverride(awardOverrideUrl(override)), "Award image saved."); }}>
            <label htmlFor="award-image-url" className="block text-xs font-medium text-gray-600 mb-1">Manual image URL (optional)</label>
            <input id="award-image-url" type="url" value={override} onChange={(event) => setOverride(event.target.value)} placeholder="https://…" className={inputClass} />
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="submit" className="px-3 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Save image</button>
              <button type="button" className={buttonClass} onClick={() => overrideRef.current?.click()}>Upload image</button>
              {award.image_override_url && <button type="button" className={buttonClass} onClick={() => void run(async () => patchOverride(null), "Automatic image restored.")}>Use automatic image</button>}
            </div>
          </form>
          <input hidden ref={overrideRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void run(async () => { const uploaded = await uploadFile(file, "override"); try { await patchOverride(uploaded.publicUrl); } catch (err) { await cleanupFailedUpload(uploaded.path, err); } }, "Award image uploaded."); }} />
          <p className="text-xs text-gray-500 mt-3">JPG, PNG or WebP, up to 10 MB. Uploads are saved to the award’s media folder.</p>
          <button className={`${buttonClass} mt-3`} onClick={() => void run(async () => {
            const response = await fetch("/api/awards/catalog", { method: "POST" });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error ?? "Could not refresh automatic images. Try again.");
            if (result.source === "saved") throw new Error(result.message ?? "Provider unavailable. Existing catalog and manual overrides were preserved; try refreshing later.");
            const { data, error } = await supabase.from("awards").select("*").eq("id", award.id).single();
            if (error) throw error;
            onChange(data as Award);
          }, "Automatic award images refreshed. Manual overrides were kept.")}>Refresh automatic images</button>
        </div>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3 mb-4"><div><h3 className="text-sm font-semibold text-gray-900">Team gallery</h3><p className="text-xs text-gray-500 mt-1">Photos of your team with this award. Published photos appear on its public page.</p></div><button className="shrink-0 px-3 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg" disabled={loading} onClick={() => uploadRef.current?.click()}>Add photos</button></div>
          <input hidden ref={uploadRef} multiple type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const files = Array.from(event.target.files ?? []); event.target.value = ""; if (files.length) void run(() => addPhotos(files), "Team photos uploaded."); }} />
          {loading ? <p className="text-sm text-gray-500 py-6">Loading photos…</p> : photos.length === 0 ? <p className="text-sm text-gray-500 text-center border border-dashed border-gray-300 rounded-lg p-8">No team photos yet. Add event photos to start this gallery.</p> : <div className="space-y-5">{photos.map((photo, index) => <PhotoEditor key={photo.id} photo={photo} index={index} total={photos.length} busy={busy} onSave={(values) => void run(() => updatePhoto(photo, values), "Photo saved.")} onCover={() => void run(async () => { const { error } = await supabase.rpc("set_award_cover_photo", { p_award_id: award.id, p_photo_id: photo.is_cover ? null : photo.id }); if (error) throw error; await load(); }, "Gallery cover updated.")} onMove={(direction) => void run(() => movePhoto(index, direction), "Photo order saved.")} onDelete={() => void removePhoto(photo)} />)}</div>}
        </div>
      </div>
    </fieldset>
    {busy && <p role="status" className="text-xs text-gray-500 mt-4">Saving changes…</p>}
    {modal}
  </section>;
}

function PhotoEditor({ photo, index, total, busy, onSave, onCover, onMove, onDelete }: {
  photo: AwardPhoto; index: number; total: number; busy: boolean;
  onSave: (values: Pick<AwardPhoto, "caption_en" | "caption_tr" | "is_published">) => void;
  onCover: () => void; onMove: (direction: -1 | 1) => void; onDelete: () => void;
}) {
  const [captionEn, setCaptionEn] = useState(photo.caption_en);
  const [captionTr, setCaptionTr] = useState(photo.caption_tr);
  const [published, setPublished] = useState(photo.is_published);
  const dirty = captionEn !== photo.caption_en || captionTr !== photo.caption_tr || published !== photo.is_published;
  return <article className="border-t border-gray-200 pt-5 first:border-0 first:pt-0">
    <div className="flex flex-col sm:flex-row gap-4">
      <img src={photo.image_url} alt={photo.caption_en || "Award team photo"} width={160} height={120} className="w-full sm:w-32 h-40 sm:h-28 object-cover rounded-lg bg-gray-100" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
        <label className="block text-xs font-medium text-gray-600">Caption (English)<input value={captionEn} onChange={(event) => setCaptionEn(event.target.value)} className={`${inputClass} mt-1`} /></label>
        <label className="block text-xs font-medium text-gray-600">Caption (Turkish)<input value={captionTr} onChange={(event) => setCaptionTr(event.target.value)} className={`${inputClass} mt-1`} /></label>
        <label className="inline-flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} className="w-4 h-4 rounded accent-blue-600" />Published</label>
        <button className={`${buttonClass} sm:justify-self-end`} disabled={!dirty || busy} onClick={() => { setCaptionEn(captionEn.trim()); setCaptionTr(captionTr.trim()); onSave({ caption_en: captionEn.trim(), caption_tr: captionTr.trim(), is_published: published }); }}>Save photo</button>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2 mt-3">
      <button className={`${buttonClass} ${photo.is_cover ? "bg-blue-50 text-blue-700 border-blue-200" : ""}`} onClick={onCover}>{photo.is_cover ? "Cover · remove cover" : "Make cover"}</button>
      <button className={buttonClass} disabled={index === 0 || busy} onClick={() => onMove(-1)}>Move earlier</button>
      <button className={buttonClass} disabled={index === total - 1 || busy} onClick={() => onMove(1)}>Move later</button>
      <button className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg border border-red-200 disabled:opacity-50" onClick={onDelete}>Delete</button>
    </div>
    {photo.is_cover && !photo.is_published && <p className="text-xs text-amber-700 mt-2">This cover is unpublished. Visitors see the first published photo instead.</p>}
  </article>;
}
