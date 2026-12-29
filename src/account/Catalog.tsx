import { useEffect, useRef, useState, type FormEvent } from "react";
import { NavLink } from "react-router-dom";
import type { AxiosInstance } from "axios";
import { storageUrl } from "../api";
import { catalog, citySchema, imageOf, packet, type City, type Entry, type Kind } from "./catalogData";
import CatalogForm from "./CatalogForm";
import { Notice } from "./Common";
import { problem, type Problem } from "./errors";

type Props = { kind: Kind; client: AxiosInstance };
type Action = { mode: "Tambah" } | { mode: "Detail" | "Edit" | "Hapus"; id: number };

function summary(item: Entry) {
  if (!("price" in item)) return (item.officeSpaces_count ?? 0) + " kantor";
  return [item.city?.name, "Rp" + item.price.toLocaleString("id-ID"), item.duration + " hari"].filter(Boolean).join(" · ");
}

function Detail({ item }: { item: Entry }) {
  return (
    <div className="fo-detail">
      <img src={storageUrl(imageOf(item))} alt={item.name} />
      <h2>{item.name}</h2>
      <p>{summary(item)}</p>
      {"price" in item && <>
        <p>{item.address}</p>
        <p>{item.about}</p>
        <p>{item.is_open ? "Buka" : "Tutup"} · {item.is_full_booked ? "Penuh" : "Belum penuh"} · {item.is_popular ? "Populer" : "Tidak populer"}</p>
        <p>{item.rating == null ? "Belum ada rating" : "Rating " + item.rating + "/5"}</p>
      </>}
    </div>
  );
}

function Editor({ client, kind, action, close }: Props & { action: Action; close: (saved?: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [record, setRecord] = useState<{ item?: Entry; cities: City[] }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Problem>();
  const { mode } = action;
  const { title, schema } = catalog[kind];
  const editing = mode === "Edit" || mode === "Tambah";
  const url = "/" + kind + ("id" in action ? "/" + action.id : "");

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    async function load() {
      const [detail, list] = await Promise.all([
        mode !== "Tambah" ? client.get(url, options) : undefined,
        editing && kind === "offices" ? client.get("/cities", options) : undefined,
      ]);
      const item = detail && schema.parse(detail.data.data);
      if (item && "id" in action && item.id !== action.id) throw new Error("ID tidak sesuai");
      const cities = list ? citySchema.array().parse(list.data.data) : [];
      setRecord({ item, cities });
    }
    load().catch(err => {
      if (!controller.signal.aborted) setError(problem(err));
    });
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [action, client, editing, kind, mode, schema, url]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !record || mode === "Detail") return;
    const form = event.currentTarget;
    setError(undefined);
    setBusy(true);
    try {
      if (mode === "Hapus") {
        await client.delete(url);
      } else {
        const result = packet(kind, new FormData(form), mode === "Edit");
        if (result.errors) {
          setError({ message: "Periksa kembali isian formulir.", fields: result.errors });
          return;
        }
        const saved = await client.request({ url, method: result.method, data: result.data });
        if (saved.status !== 204) schema.parse(saved.data?.data);
      }
      const verb = mode === "Hapus" ? "dihapus" : mode === "Edit" ? "diperbarui" : "ditambahkan";
      close(title + " berhasil " + verb + ".");
    } catch (err) {
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby="fo-dialog-title"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <form onSubmit={submit} noValidate>
        <h2 id="fo-dialog-title">{mode} {title.toLowerCase()}</h2>
        {!record && !error && <p role="status">Memuat data…</p>}
        {record && <fieldset disabled={busy}>
          {editing && <CatalogForm kind={kind} item={record.item} cities={record.cities} errors={error?.fields} />}
          {mode === "Detail" && record.item && <Detail item={record.item} />}
          {mode === "Hapus" && <p>Hapus <strong>{record.item?.name}</strong> dari katalog? Data ini tidak akan tampil lagi di halaman publik.</p>}
        </fieldset>}
        <Notice error={error?.message} />
        <footer>
          <button type="button" className="fo-btn" disabled={busy} onClick={() => close()}>
            {mode === "Detail" || !record ? "Tutup" : "Batal"}
          </button>
          {record && mode !== "Detail" &&
            <button type="submit" disabled={busy} className={"fo-btn " + (mode === "Hapus" ? "fo-delete" : "fo-primary")}>
              {busy ? "Memproses…" : mode === "Hapus" ? "Ya, hapus" : "Simpan"}
            </button>}
        </footer>
      </form>
    </dialog>
  );
}

export default function Catalog({ client, kind }: Props) {
  const { title, schema } = catalog[kind];
  const [items, setItems] = useState<Entry[]>();
  const [action, setAction] = useState<Action>();
  const [search, setSearch] = useState("");
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    client.get("/" + kind, { signal: controller.signal })
      .then(({ data }) => setItems(schema.array().parse(data.data)))
      .catch(err => {
        if (!controller.signal.aborted) setError(problem(err).message);
      });
    return () => controller.abort();
  }, [client, kind, revision, schema]);

  function refresh() {
    setItems(undefined);
    setError("");
    setRevision(n => n + 1);
  }
  function close(saved?: string) {
    setAction(undefined);
    setSuccess(saved ?? "");
    if (saved) {
      setSearch("");
      refresh();
    }
  }
  const visible = items?.filter(row => row.name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <section className="fo-catalog">
      <div className="fo-heading">
        <h1>Daftar <em>{title.toLowerCase()}.</em></h1>
        <button className="fo-btn fo-primary" onClick={() => setAction({ mode: "Tambah" })}>+ Tambah {title.toLowerCase()}</button>
      </div>
      <div className="fo-toolbar">
        <nav aria-label="Katalog">
          <NavLink to="/dashboard/cities">Kota</NavLink>
          <NavLink to="/dashboard/offices">Kantor</NavLink>
        </nav>
        <input type="search" aria-label={"Cari " + title.toLowerCase()} placeholder={"Cari nama " + title.toLowerCase()}
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {success && <p role="status" className="fo-success">{success}</p>}
      {error ? <>
        <Notice error={error} />
        <button className="fo-btn" onClick={refresh}>Coba lagi</button>
      </> : !visible ? <p role="status">Memuat data…</p>
        : visible.length === 0 ? <p>{items?.length ? "Nama tidak ditemukan." : "Belum ada data."}</p>
        : <ul>{visible.map(item =>
          <li key={item.id}>
            <img className="fo-thumb" src={storageUrl(imageOf(item))} alt="" />
            <div>
              <h2>{item.name}</h2>
              <p>{summary(item)}</p>
            </div>
            <div className="fo-actions">
              {(["Detail", "Edit", "Hapus"] as const).map(mode =>
                <button key={mode} onClick={() => setAction({ mode, id: item.id })}>{mode}</button>
              )}
            </div>
          </li>
        )}</ul>}
      {action && <Editor client={client} kind={kind} action={action} close={close} />}
    </section>
  );
}
