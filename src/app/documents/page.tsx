"use client";

import React, { useState } from "react";
import { ExternalLink, FileText, History, Plus, RotateCcw, Upload, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { CompanyDocument } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";

export default function DocumentsPage() {
  const {
    currentUser,
    documents,
    restoreDocumentVersion,
    addDocumentVersion,
    createDocument,
  } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const [historyDoc, setHistoryDoc] = useState<CompanyDocument | null>(null);
  const [uploadDoc, setUploadDoc] = useState<CompanyDocument | null>(null);
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [changeNote, setChangeNote] = useState("");

  const [newForm, setNewForm] = useState<{
    title: string;
    category: CompanyDocument["category"];
    accessLevel: CompanyDocument["accessLevel"];
    fileType: string;
    fileSize: string;
    storageSource: "Portal Private" | "Google Drive Link";
    externalUrl: string;
    changeNote: string;
  }>({
    title: "",
    category: "Policy",
    accessLevel: "All Staff",
    fileType: "PDF",
    fileSize: "1.2 MB",
    storageSource: "Portal Private",
    externalUrl: "",
    changeNote: "",
  });

  const visibleDocs = documents.filter((d) => {
    if (currentUser.role === "founder") return true;
    if (currentUser.role === "management") return d.accessLevel !== "Founder Only";
    if (currentUser.role === "team_leader") {
      return d.accessLevel === "All Staff" || d.accessLevel === "Team Leaders+";
    }
    return d.accessLevel === "All Staff";
  });

  const liveHistoryDoc = historyDoc
    ? documents.find((d) => d.id === historyDoc.id) || historyDoc
    : null;

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 30 · Versioned Hybrid Storage"
        title="Document Repository"
        description="Supports both private portal uploads (for sensitive paperwork) and Google Drive links (for large/collaborative files) with version history and restore."
        actions={
          perms.canRestoreDocumentVersions && (
            <button onClick={() => setShowNewDoc(true)} className="nvd-btn-primary">
              <Plus className="h-4 w-4" /> Add Document
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleDocs.map((doc) => (
          <div key={doc.id} className="nvd-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-caramel/35 bg-caramel-muted text-caramel-light">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg text-cream leading-snug">{doc.title}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <StatusBadge tone="caramel">{doc.currentVersion}</StatusBadge>
                    <StatusBadge tone="neutral">{doc.category}</StatusBadge>
                    <StatusBadge tone="info">{doc.accessLevel}</StatusBadge>
                    {doc.storageSource === "Google Drive Link" && (
                      <StatusBadge tone="warning">Google Drive</StatusBadge>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono text-cream-dim shrink-0">{doc.fileSize}</span>
            </div>

            <div className="text-xs text-cream-dim">
              Last updated by <strong className="text-cream">{doc.updatedBy}</strong> on {doc.updatedAt} · {doc.versions.length} versions retained
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-borderbrown-subtle">
              <button
                onClick={() => setHistoryDoc(doc)}
                className="nvd-btn-secondary text-xs py-1.5 px-3"
              >
                <History className="h-3.5 w-3.5" /> Version History
              </button>
              {safeExternalUrl(doc.externalUrl) && (
                <a
                  href={safeExternalUrl(doc.externalUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nvd-btn-ghost text-xs py-1.5 px-3 text-caramel-light"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Link
                </a>
              )}
              {perms.canRestoreDocumentVersions && (
                <button
                  onClick={() => {
                    setUploadDoc(doc);
                    setChangeNote("");
                  }}
                  className="nvd-btn-ghost text-xs py-1.5 px-3"
                >
                  <Upload className="h-3.5 w-3.5" /> New Version
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Document Modal */}
      {showNewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Add Document Record</h3>
              <button onClick={() => setShowNewDoc(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newForm.title.trim()) return;
                createDocument(newForm);
                setNewForm({
                  title: "",
                  category: "Policy",
                  accessLevel: "All Staff",
                  fileType: "PDF",
                  fileSize: "1.2 MB",
                  storageSource: "Portal Private",
                  externalUrl: "",
                  changeNote: "",
                });
                setShowNewDoc(false);
              }}
              className="space-y-3"
            >
              <input
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                placeholder="Document title"
                className="nvd-input"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newForm.category}
                  onChange={(e) =>
                    setNewForm({ ...newForm, category: e.target.value as CompanyDocument["category"] })
                  }
                  className="nvd-input"
                >
                  <option value="Policy">Policy</option>
                  <option value="Project">Project</option>
                  <option value="Learning">Learning</option>
                  <option value="Report">Report</option>
                  <option value="Agreement">Agreement</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Template">Template</option>
                </select>
                <select
                  value={newForm.accessLevel}
                  onChange={(e) =>
                    setNewForm({
                      ...newForm,
                      accessLevel: e.target.value as CompanyDocument["accessLevel"],
                    })
                  }
                  className="nvd-input"
                >
                  <option value="All Staff">All Staff</option>
                  <option value="Team Leaders+">Team Leaders+</option>
                  <option value="Management+">Management+</option>
                  <option value="Founder Only">Founder Only</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newForm.storageSource}
                  onChange={(e) =>
                    setNewForm({
                      ...newForm,
                      storageSource: e.target.value as "Portal Private" | "Google Drive Link",
                    })
                  }
                  className="nvd-input"
                >
                  <option value="Portal Private">Portal Private Storage</option>
                  <option value="Google Drive Link">Google Drive Link</option>
                </select>
                <input
                  value={newForm.fileType}
                  onChange={(e) => setNewForm({ ...newForm, fileType: e.target.value })}
                  placeholder="PDF / DOCX / Sheet"
                  className="nvd-input"
                />
              </div>
              {newForm.storageSource === "Google Drive Link" && (
                <input
                  value={newForm.externalUrl}
                  onChange={(e) => setNewForm({ ...newForm, externalUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="nvd-input text-xs"
                  required
                />
              )}
              <textarea
                value={newForm.changeNote}
                onChange={(e) => setNewForm({ ...newForm, changeNote: e.target.value })}
                rows={2}
                placeholder="Initial version notes..."
                className="nvd-input resize-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewDoc(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Save Document</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {liveHistoryDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-cream">Version History</h3>
                <p className="text-xs text-cream-dim">{liveHistoryDoc.title}</p>
              </div>
              <button onClick={() => setHistoryDoc(null)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              {liveHistoryDoc.versions.map((ver, idx) => (
                <div
                  key={`${ver.version}-${idx}`}
                  className="rounded-lg border border-borderbrown bg-espresso-dark p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-caramel-light">
                        {ver.version}
                      </span>
                      {idx === 0 && <StatusBadge tone="success">Current</StatusBadge>}
                    </div>
                    <span className="text-[11px] text-cream-dim">{ver.fileSize}</span>
                  </div>
                  <p className="text-xs text-cream-muted">{ver.changeNote}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-cream-dim">
                      {ver.updatedBy} · {ver.updatedAt}
                    </span>
                    {idx > 0 && perms.canRestoreDocumentVersions && (
                      <button
                        onClick={() => restoreDocumentVersion(liveHistoryDoc.id, ver.version)}
                        className="inline-flex items-center gap-1 text-xs text-caramel-light hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" /> Restore
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Upload Version Modal */}
      {uploadDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl text-cream">Upload New Version</h3>
            <p className="text-xs text-cream-muted">{uploadDoc.title}</p>
            <textarea
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              rows={3}
              placeholder="Summarize what changed in this version..."
              className="nvd-input resize-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setUploadDoc(null)} className="nvd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!changeNote.trim()) return;
                  addDocumentVersion(uploadDoc.id, changeNote, uploadDoc.fileSize);
                  setUploadDoc(null);
                }}
                className="nvd-btn-primary"
              >
                Save New Version
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
