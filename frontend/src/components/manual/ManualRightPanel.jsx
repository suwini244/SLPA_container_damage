import React from "react";
import Card from "../Card";
import CardTitle from "../CardTitle";
import BBoxEditor from "../BBoxEditor";

export default function ManualRightPanel({
  t,
  items,
  totalDamages,
  editingItemId,
  toggleEditing,
  isDrawing,
  setIsDrawing,
  newBoxLabel,
  setNewBoxLabel,
  hoveredDamage,
  setHoveredDamage,
  selectedDamage,
  setSelectedDamage,
  updateDamage,
  deleteDamage,
  addManualBox,
}) {
  return (
    <Card className="max-h-[75vh] overflow-y-auto lg:h-[calc(100vh-200px)] lg:max-h-none">
      <div className="flex items-start justify-between gap-3">
        <CardTitle>{t("damageResultsTitle")}</CardTitle>

        <div className="rounded-md bg-slate-50 px-3 py-1.5 text-sm text-slate-700 dark:bg-slpa-text dark:text-slpa-border">
          {t("totalDamages")}:{" "}
          <span className="font-semibold dark:text-slpa-bg">
            {totalDamages}
          </span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-4 flex h-[300px] items-center justify-center rounded-md border border-dashed bg-slate-100 text-sm text-slate-500 dark:bg-slpa-text dark:border-slpa-border/20 dark:text-slpa-border">
          {t("uploadPromptRight")}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {items.map((it) => (
            <div
              key={it.id}
              className="rounded-lg border border-slpa-border bg-white dark:bg-slpa-text dark:border-slpa-border/20"
            >
              <div className="flex items-center justify-between border-b px-3 py-2">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slpa-bg">
                  {it.file.name}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 dark:text-slpa-border">
                    {t("damagesLabel")}:{" "}
                    <span className="font-semibold dark:text-slpa-bg">
                      {it.damages.length}
                    </span>
                  </span>
                  <button
                    onClick={() => toggleEditing(it.id)}
                    disabled={it.status !== "done"}
                    className="rounded-md border px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slpa-border/20 dark:text-slpa-border dark:hover:bg-slpa-blueDark/10"
                  >
                    {editingItemId === it.id
                      ? t("doneEditingBoxes")
                      : t("editBoundingBoxes")}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 p-3 grid-cols-1">
                {editingItemId === it.id && it.status === "done" && (
                  <div className="rounded-md border bg-slate-50 p-2 text-xs text-slate-700 dark:border-slpa-border/20 dark:bg-slate-900 dark:text-slpa-border">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setIsDrawing((v) => !v)}
                        className={`rounded-md border px-2.5 py-1 font-semibold dark:border-slpa-border/20 ${
                          isDrawing
                            ? "bg-blue-600 text-white border-blue-700"
                            : "bg-white text-slate-700 hover:bg-slate-50 dark:bg-slpa-text dark:text-slpa-bg"
                        }`}
                      >
                        {isDrawing ? t("drawingModeOn") : t("addBoundingBox")}
                      </button>
                      <button
                        onClick={() => {
                          if (!selectedDamage || selectedDamage.itemId !== it.id)
                            return;
                          deleteDamage(it.id, selectedDamage.damageId);
                        }}
                        disabled={!selectedDamage || selectedDamage.itemId !== it.id}
                        className="rounded-md border bg-white px-2.5 py-1 font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slpa-border/20 dark:bg-slpa-text dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        {t("deleteSelectedBox")}
                      </button>
                      <span className="text-slate-500 dark:text-slpa-border">
                        {t("editBoxesHint")}
                      </span>
                    </div>

                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slpa-border">
                          {t("selectedBoxLabel")} (new)
                        </label>
                        <input
                          value={newBoxLabel}
                          onChange={(e) => setNewBoxLabel(e.target.value)}
                          className="mt-1 w-full rounded-md border border-slpa-border bg-white px-2 py-1 text-xs dark:border-slpa-border/20 dark:bg-slpa-text dark:text-slpa-bg"
                          placeholder="damage"
                        />
                      </div>
                    </div>

                  </div>
                )}

                <BBoxEditor
                  src={it.url}
                  alt={it.file.name}
                  damages={it.damages || []}
                  hoveredDamageId={
                    hoveredDamage?.itemId === it.id
                      ? hoveredDamage.damageId
                      : null
                  }
                  selectedDamageId={
                    selectedDamage?.itemId === it.id
                      ? selectedDamage.damageId
                      : null
                  }
                  onHoverDamageIdChange={(damageId) =>
                    setHoveredDamage(damageId ? { itemId: it.id, damageId } : null)
                  }
                  onSelectedDamageIdChange={(damageId) =>
                    setSelectedDamage(
                      damageId ? { itemId: it.id, damageId } : null
                    )
                  }
                  isEditing={editingItemId === it.id && it.status === "done"}
                  isDrawing={editingItemId === it.id && it.status === "done" && isDrawing}
                  onDrawingChange={(v) => setIsDrawing(v)}
                  onAddBox={(box) => addManualBox(it.id, box)}
                  onUpdateBox={(damageId, box) =>
                    updateDamage(it.id, damageId, { box })
                  }
                  onUpdateDamage={(damageId, patch) =>
                    updateDamage(it.id, damageId, patch)
                  }
                />

                <div className="rounded-md border bg-white p-3 dark:bg-slate-900 dark:border-slpa-border/20">
                  {it.status === "detecting" ? (
                    <p className="text-sm text-amber-700">
                      {t("detectingMsg")}
                    </p>
                  ) : it.status === "error" ? (
                    <p className="text-sm text-red-700">
                      Detection failed: {it.error || "unknown error"}
                    </p>
                  ) : it.damages.length === 0 ? (
                    <p className="text-sm text-slate-600 dark:text-slpa-border">
                      {t("noDamagesMsg")}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {it.damages.map((d, idx) => {
                        const isHovered =
                          hoveredDamage?.itemId === it.id &&
                          hoveredDamage?.damageId === d.id;
                        const isSelected =
                          selectedDamage?.itemId === it.id &&
                          selectedDamage?.damageId === d.id;

                        return (
                          <div
                            key={d.id || idx}
                            onMouseEnter={() =>
                              setHoveredDamage({ itemId: it.id, damageId: d.id })
                            }
                            onMouseLeave={() => setHoveredDamage(null)}
                            onClick={() => {
                              if (editingItemId !== it.id) return;
                              setSelectedDamage({ itemId: it.id, damageId: d.id });
                            }}
                            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm border transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 border-blue-400 dark:bg-blue-900/20 dark:border-blue-500"
                                : isHovered
                                ? "bg-yellow-50 border-yellow-400 dark:bg-yellow-900/20 dark:border-yellow-500"
                                : "bg-slate-50 border-slpa-border/20 dark:bg-slpa-text"
                            }`}
                          >
                            <span className="font-bold text-slate-400">
                              {idx + 1}
                            </span>
                            <span
                              className={`font-medium ${
                                isSelected
                                  ? "text-blue-700 dark:text-blue-300"
                                  : isHovered
                                  ? "text-yellow-700 dark:text-yellow-400"
                                  : "text-slate-800 dark:text-slpa-bg"
                              }`}
                            >
                              {d.label}
                            </span>
                            <span className="text-slate-600 dark:text-slpa-border">
                              {d.source !== "manual" && (
                                <> | {((d.confidence ?? 1) * 100).toFixed(1)}%</>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {it.debugImages && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slpa-border/20">
                      <p className="text-xs font-semibold text-slate-600 dark:text-slpa-border mb-2">
                        Debug Visualizations:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {it.debugImages.dino_bbox && (
                          <a
                            href={it.debugImages.dino_bbox}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
                          >
                            📦 DINO Bbox
                          </a>
                        )}
                        {it.debugImages.sam_mask && (
                          <a
                            href={it.debugImages.sam_mask}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs px-2 py-1 rounded bg-cyan-100 text-cyan-700 hover:bg-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-400"
                          >
                            🎭 SAM Mask
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
