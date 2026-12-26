"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import type { Project, ProjectId, Status } from "@/lib/content";
import { readStore, subscribeStore, track, writeStore } from "@/lib/track";
import { useContact } from "./Contact";
import { FollowUpDemo } from "./demos/FollowUpDemo";

const RECENT_KEY = "ph:recent";

export function Work({ groups, openFirst }: { groups: [Status, Project[]][]; openFirst: ProjectId }) {
  const { route } = useContact();
  const [open, setOpen] = useState<ProjectId | null>(openFirst);
  const stored = useSyncExternalStore(subscribeStore, () => readStore(RECENT_KEY), () => "");
  const all = groups.flatMap(([, list]) => list);
  const recentIds = stored.split(",").filter(Boolean);
  const recent = recentIds.flatMap((id) => all.find((p) => p.id === id) ?? []).slice(0, 3);

  function show(id: ProjectId) {
    setOpen(id);
    writeStore(RECENT_KEY, [id, ...recentIds.filter((r) => r !== id)].slice(0, 4).join(","));
    track("portfolio_open", { route, placement: "karya", project: id });
  }

  return (
    <section id="karya" className="wrap section" aria-labelledby="karya-title">
      <h2 id="karya-title">Di balik setiap fitur, ada pekerjaan nyata.</h2>

      <div className="recent">
        <span>Terakhir Anda lihat</span>
        {recent.length === 0 && <span className="none">Proyek yang Anda buka akan tersimpan di sini.</span>}
        {recent.map((p) => (
          <button key={p.id} type="button" className="link" onClick={() => { show(p.id); document.getElementById(p.id)?.scrollIntoView({ block: "center" }); }}>
            {p.name}
          </button>
        ))}
      </div>

      {groups.map(([status, list]) => (
        <div key={status} className="group">
          <h3 className="status">{status}</h3>
          <div>
            {list.map((project) => (
              <details key={project.id} id={project.id} className="project" open={open === project.id}>
                <summary onClick={(e) => { e.preventDefault(); if (open === project.id) setOpen(null); else show(project.id); }}>
                  <span className="name">{project.name}</span>
                  <span className="category">{project.category}</span>
                  <i className="plus" aria-hidden="true" />
                </summary>
                <div className="project-body">
                  <div>
                    <p>{project.summary}</p>
                    {project.url && <a className="link" href={project.url} target="_blank" rel="noopener">Buka {project.name}</a>}
                  </div>
                  <Visual project={project} />
                </div>
              </details>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Visual({ project }: { project: Project }) {
  if (project.media) return <Image {...project.media} alt={project.media.alt} />;
  if (project.id === "plcrm") return <FollowUpDemo />;
  if (!project.table) return null;
  const [head, ...rows] = project.table;
  return (
    <figure className="illustration">
      <table>
        <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row.join()}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
      <figcaption>Ilustrasi alur, data fiktif</figcaption>
    </figure>
  );
}
