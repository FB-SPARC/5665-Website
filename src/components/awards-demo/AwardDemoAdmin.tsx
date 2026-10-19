"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import Link from "next/link";
import { useAwardDemo, type DemoPhoto } from "./DemoProvider";
import { resolveAwardImage } from "@/lib/award-images";
import type { Award } from "@/types";
import "./admin-demo.css";
import AwardVisual from "./AwardVisual";
import { DemoIcon } from "./Icons";

async function imageData(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPG, PNG, or WebP image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Each image must be smaller than 10 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * ratio);
    canvas.height = Math.round(image.height * ratio);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not read this image.");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.78);
  } finally { URL.revokeObjectURL(url); }
}

export default function AwardDemoAdmin({ locale }: { locale: string }) {
  const { awards, state, catalog, trophyFor, setCatalog, update, reset } = useAwardDemo();
  const [selected, setSelected] = useState("a7d4f211-d29f-4e78-b751-45514c2c6ee0");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: "", event: "", year: new Date().getFullYear() });
  const [creationImage, setCreationImage] = useState("");
  const filesRef = useRef<HTMLInputElement>(null);
  const trophyRef = useRef<HTMLInputElement>(null);
  const newTrophyRef = useRef<HTMLInputElement>(null);
  const award = awards.find((item) => item.id === selected) ?? awards[0];
  const photos = state.photos[award.id] ?? [];
  const trophy = trophyFor(award);
  const preview = resolveAwardImage({ title_en: form.title, event_en: form.event, year: form.year }, catalog);
  const base = `/${locale}/demo/awards`;
  const store = (change: Parameters<typeof update>[0], success: string) => {
    try { update(change); setError(""); setNotice(success); }
    catch { setError("Browser storage is full or unavailable. Remove a demo photo and try again. Your last saved changes are still intact."); }
  };
  async function refreshCatalog() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/demo/award-images");
      if (!response.ok) throw new Error("Could not refresh images. Try again.");
      const result = await response.json();
      setCatalog(result.catalog);
      setNotice(result.source === "live" ? `Loaded ${result.catalog.length} trophy references. Automatic matches updated; manual overrides are kept.` : result.message);
      return result.catalog;
    } catch (err) { setError(err instanceof Error ? err.message : "Could not refresh images."); return catalog; }
    finally { setBusy(false); }
  }
  async function createAward(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.event.trim()) return;
    if (!Number.isInteger(form.year) || form.year < 1992 || form.year > 2100) { setError("Choose a season between 1992 and 2100."); return; }
    const available = await refreshCatalog();
    const id = crypto.randomUUID();
    const created: Award = { id, title_en: form.title.trim(), title_tr: form.title.trim(), event_en: form.event.trim(), event_tr: form.event.trim(), year: form.year, category_en: null, category_tr: null, is_active: true, display_order: -1, home_order: null, golden_border: false, created_at: new Date().toISOString() };
    const match = resolveAwardImage(created, available);
    try {
      update((previous) => ({ ...previous, addedAwards: [created, ...previous.addedAwards], customImages: creationImage ? { ...previous.customImages, [id]: creationImage } : previous.customImages }));
      setSelected(id); setEditing(true); setCreating(false); setForm({ title: "", event: "", year: new Date().getFullYear() }); setCreationImage("");
      setNotice(creationImage ? "Demo award created with your manual image override." : match ? "Demo award created. Its trophy image was found and added automatically." : "Demo award created. No reliable trophy match was found; upload an override below.");
    } catch { setError("Could not save the award in browser storage. Remove a demo photo and try again."); }
  }
  async function uploadPhotos(files: FileList | null) {
    if (!files?.length) return;
    if (files.length > 8) { setError("Add up to 8 photos at a time."); return; }
    const awardId = award.id;
    setBusy(true); setError("");
    try {
      const added: DemoPhoto[] = await Promise.all(Array.from(files).map(async (file) => ({ id: crypto.randomUUID(), url: await imageData(file), caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") })));
      store((previous) => ({ ...previous, photos: { ...previous.photos, [awardId]: [...(previous.photos[awardId] ?? []), ...added] } }), `${added.length} team ${added.length === 1 ? "photo added" : "photos added"}. Open the public gallery to see ${added.length === 1 ? "it" : "them"}.`);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add photos."); }
    finally { setBusy(false); }
  }
  return <div className="ad-admin"><div>
    <header className="ad-admin-heading"><div><h1>Awards</h1><p>Manage awards, trophy images, and team galleries.</p></div><div className="ad-admin-actions"><button className="ad-button ad-button-secondary" disabled={busy} onClick={refreshCatalog}><DemoIcon name="refresh" size={16} />{busy ? "Working…" : "Refresh trophy catalog"}</button><button className="ad-button" onClick={() => setCreating(!creating)}>{creating ? "Cancel new award" : "+ Create award"}</button></div></header>
    <p className="ad-admin-demo-note">Admin preview · Uses a copy of your awards. Uploads and edits are saved in this browser only.</p>
    {notice && <p className="ad-notice" role="status">{notice}</p>}{error && <p className="ad-error" role="alert">{error}</p>}
    {creating && <section className="ad-admin-section ad-create"><h2>Create an award</h2><p>Enter an award name and event. The trophy image is looked up automatically when you create it.</p><form onSubmit={createAward}><div className="ad-form-grid"><label>Award name<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Engineering Inspiration Award" /></label><label>Event<input required value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} placeholder="e.g. Bosphorus Regional" /></label><label>Year<input type="number" min="1992" max="2100" required value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} /></label></div><div className="ad-create-preview"><AwardVisual key={creationImage || preview?.reference.id || "none"} award={{ title_en: form.title, event_en: form.event, year: form.year }} manual={Boolean(creationImage)} reference={creationImage ? { id: "new-override", image: creationImage, title: "Manual override", sourceUrl: "", tags: [] } : preview?.reference} /><div><strong>{creationImage ? "Manual image override" : preview ? "Trophy found automatically" : "Automatic image preview"}</strong><p>{creationImage ? "Your uploaded image will take priority." : preview?.reference.title ?? "Enter a name and event to find a matching trophy."}</p><button type="button" className="ad-text-button" onClick={() => newTrophyRef.current?.click()}>Upload manual override</button>{creationImage && <button type="button" className="ad-text-button" onClick={() => setCreationImage("")}>Use automatic image</button>}</div></div><input hidden ref={newTrophyRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { try { setCreationImage(await imageData(file)); } catch (err) { setError(err instanceof Error ? err.message : "Could not read image."); } } e.target.value = ""; }} /><button className="ad-button" disabled={busy} type="submit">{busy ? "Finding trophy image…" : "Create award & find image"}<DemoIcon name="arrow" size={16} /></button></form></section>}
    {editing && <div id="award-demo-editor"><div className="ad-editor-heading"><h2>Edit award images & photos</h2><button className="ad-button ad-button-secondary" onClick={() => setEditing(false)}>Close editor</button></div><div className="ad-admin-layout"><aside className="ad-admin-sidebar"><label htmlFor="manage-award">Choose an award</label><select id="manage-award" value={award.id} onChange={(e) => { setSelected(e.target.value); setNotice(""); setError(""); }}>{awards.map((item) => <option key={item.id} value={item.id}>{item.year} · {item.title_en} · {item.event_en}</option>)}</select><p>Old awards use the same automatic lookup as new ones.</p><Link className="ad-text-link" href={`${base}/${award.id}`}>Open this award’s page<DemoIcon name="arrow" size={16} /></Link>{state.addedAwards.some((item) => item.id === award.id) && <button className="ad-text-button ad-remove" onClick={() => { const id = award.id; store((previous) => { const photos = { ...previous.photos }; const covers = { ...previous.covers }; const overrides = { ...previous.overrides }; const customImages = { ...previous.customImages }; delete photos[id]; delete covers[id]; delete overrides[id]; delete customImages[id]; return { ...previous, photos, covers, overrides, customImages, addedAwards: previous.addedAwards.filter((item) => item.id !== id) }; }, "Demo award removed."); setSelected("a7d4f211-d29f-4e78-b751-45514c2c6ee0"); }}>Remove demo award</button>}<details className="ad-lookup-help"><summary>How automatic images work</summary><p>The award name and event level select a trophy from the FRC catalog. Sponsor suffixes and the old Chairman’s Award name are recognized.</p><p>A matching season takes priority. Otherwise, a shared trophy reference is used. Your manual override always takes priority, including after a refresh.</p></details></aside>
    <div className="ad-admin-content"><section className="ad-admin-section"><div className="ad-section-heading"><div><h2>Award image</h2><p>This picture sits to the left of the award name. Banners are used when available.</p></div><span className="ad-status">{state.customImages[award.id] || state.overrides[award.id] ? "Manual override" : "Automatic"}</span></div><div className="ad-trophy-preview"><AwardVisual key={`${award.id}-${trophy?.reference.id}`} award={award} reference={trophy?.reference} manual={Boolean(state.customImages[award.id] || state.overrides[award.id])} large /><div><h3>{award.title_en}</h3><p>{award.year} · {award.event_en}</p><p className="ad-match-detail">{state.customImages[award.id] ? "Your uploaded award image" : trophy ? `${trophy.reference.title} · ${trophy.kind === "season" ? "season match" : "trophy family reference"}` : "No reliable match. Upload a manual image to complete this award."}</p>{trophy?.reference.sourceUrl && <a className="ad-text-link" href={trophy.reference.sourceUrl} target="_blank" rel="noreferrer">View image source ↗</a>}</div></div><label className="ad-field-label" htmlFor="trophy-override">Image selection</label><select id="trophy-override" value={state.overrides[award.id] ?? "auto"} onChange={(e) => { const value = e.target.value; store((previous) => { const overrides = { ...previous.overrides }; const customImages = { ...previous.customImages }; if (value === "auto") delete overrides[award.id]; else overrides[award.id] = value; delete customImages[award.id]; return { ...previous, overrides, customImages }; }, value === "auto" ? "Automatic trophy lookup restored." : "Manual trophy override saved."); }}><option value="auto">Automatic lookup (recommended)</option>{catalog.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select><div className="ad-inline-actions"><button className="ad-button ad-button-secondary" disabled={busy} onClick={() => trophyRef.current?.click()}><DemoIcon name="upload" size={16} />Upload award image</button>{state.customImages[award.id] && <button className="ad-text-button" onClick={() => store((previous) => { const customImages = { ...previous.customImages }; delete customImages[award.id]; return { ...previous, customImages }; }, "Uploaded override removed. Automatic image restored.")}>Remove uploaded override</button>}</div><input hidden type="file" ref={trophyRef} accept="image/jpeg,image/png,image/webp" onChange={async (e) => { const file = e.target.files?.[0]; const awardId = award.id; if (file) { setBusy(true); try { const url = await imageData(file); store((previous) => ({ ...previous, customImages: { ...previous.customImages, [awardId]: url } }), "Your award image override is saved."); } catch (err) { setError(err instanceof Error ? err.message : "Could not read image."); } finally { setBusy(false); } } e.target.value = ""; }} /></section>
    <section className="ad-admin-section"><div className="ad-section-heading"><div><h2>Team gallery <span className="ad-count">{photos.length}</span></h2><p>Your team with this award. These appear when someone opens the card.</p></div><button className="ad-button" disabled={busy} onClick={() => filesRef.current?.click()}><DemoIcon name="upload" size={16} />{busy ? "Adding…" : "Add team photos"}</button></div><input type="file" ref={filesRef} hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { uploadPhotos(e.target.files); e.target.value = ""; }} />
      {!photos.length && <div className="ad-admin-empty"><DemoIcon name="camera" size={32} /><p>No team photos yet. Add photos from this event to start its gallery.</p></div>}
      <div className="ad-admin-photos">{photos.map((photo, i) => <article className="ad-edit-photo" key={photo.id}><img src={photo.url} alt={photo.caption} width="400" height="280" /><label>Photo caption<input defaultValue={photo.caption} key={`${photo.id}-caption`} onBlur={(e) => { const caption = e.target.value.trim(); if (caption && caption !== photo.caption) store((previous) => ({ ...previous, photos: { ...previous.photos, [award.id]: previous.photos[award.id].map((p) => p.id === photo.id ? { ...p, caption } : p) } }), "Caption saved."); }} /></label><div className="ad-photo-actions"><button className="ad-text-button" onClick={() => store((previous) => ({ ...previous, covers: { ...previous.covers, [award.id]: photo.id } }), "Gallery cover updated.")}>{(state.covers[award.id] ?? photos[0]?.id) === photo.id ? <><DemoIcon name="check" size={14} />Cover</> : "Make cover"}</button><button className="ad-text-button" disabled={i === 0} onClick={() => store((previous) => { const reordered = [...previous.photos[award.id]]; [reordered[i - 1], reordered[i]] = [reordered[i], reordered[i - 1]]; return { ...previous, photos: { ...previous.photos, [award.id]: reordered } }; }, "Photo order saved.")}>Move earlier</button><button className="ad-text-button ad-remove" onClick={() => store((previous) => { const covers = { ...previous.covers }; if (covers[award.id] === photo.id) delete covers[award.id]; return { ...previous, covers, photos: { ...previous.photos, [award.id]: previous.photos[award.id].filter((p) => p.id !== photo.id) } }; }, "Photo removed from this demo gallery.")}>Remove</button></div></article>)}</div>
    </section></div></div></div>}
    <div className="space-y-6">
      {[...new Set(awards.map((item) => item.year))].sort((a, b) => b - a).map((year) => {
        const items = awards.filter((item) => item.year === year);
        return <section key={year} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{year}</h2>
            <span className="text-xs text-gray-400">{items.length} award{items.length === 1 ? "" : "s"}</span>
          </div>
          <div className="overflow-x-auto"><table className="w-full text-sm ad-awards-table">
            <thead><tr className="border-b border-gray-100">
              <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">Title</th>
              <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">Event</th>
              <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">Award image</th>
              <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium">Photos</th>
              <th className="text-right px-4 py-2 text-xs text-gray-500 font-medium">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">{items.map((item) => <tr key={item.id} className={editing && selected === item.id ? "bg-blue-50" : "hover:bg-gray-50"}>
              <td className="px-4 py-3 text-gray-900 font-medium">{item.title_en}</td>
              <td className="px-4 py-3 text-gray-600">{item.event_en}</td>
              <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">{state.customImages[item.id] || state.overrides[item.id] ? "Manual override" : trophyFor(item) ? "Automatic" : "No match"}</span></td>
              <td className="px-4 py-3 text-center text-gray-500">{(state.photos[item.id] ?? []).length}</td>
              <td className="px-4 py-3 text-right"><button className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 whitespace-nowrap" onClick={() => { setSelected(item.id); setEditing(true); setNotice(""); setError(""); document.querySelector("main")?.scrollTo({ top: 0, behavior: "instant" }); }}>Images & photos</button></td>
            </tr>)}</tbody>
          </table></div>
        </section>;
      })}
    </div>
    <div className="ad-admin-footnote"><p>Automatic images are selected using the award name, event level, and season. Manual overrides take priority.</p><button className="ad-text-button" onClick={() => { if (window.confirm("Reset this browser’s demo? Your demo uploads and new awards will be removed.")) { try { reset(); setEditing(false); setNotice("Demo reset to the original archive photos."); } catch { setError("Browser storage is unavailable."); } } }}>Reset demo</button></div>
  </div></div>;
}
