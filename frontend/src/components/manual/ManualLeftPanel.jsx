import React from "react";
import Card from "../Card";
import CardTitle from "../CardTitle";
import { REQUIRED_IMAGE_COUNT } from "./constants";

export default function ManualLeftPanel({
  t,
  containerId,
  setContainerId,
  inputRef,
  items,
  totalDamages,
  canSubmit,
  clearAll,
  handleFileUpload,
  requestAddImages,
  generateReport,
  submitToDatabase,
  removeItem,
}) {
  return (
    <Card className="max-h-[75vh] overflow-y-auto lg:h-[calc(100vh-200px)] lg:max-h-none">
      <div className="flex items-start justify-between gap-3">
        <CardTitle>{t("manualTitle")}</CardTitle>

        <button
          onClick={clearAll}
          className="rounded-md border px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slpa-border/20 dark:text-slpa-border dark:hover:bg-slpa-blueDark/10 transition-colors"
          disabled={items.length === 0}
        >
          {t("clearFilesBtn")}
        </button>
      </div>

      <label className="mt-4 block text-sm font-medium dark:text-slpa-border">
        {t("containerIdLabel")}
      </label>
      <input
        value={containerId}
        onChange={(e) => setContainerId(e.target.value)}
        placeholder={t("containerIdPlaceholder")}
        className="mt-1 w-full rounded-md border border-slpa-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:border-slpa-border dark:text-slpa-bg dark:placeholder-slpa-border/50"
      />

      <label className="mt-4 block text-sm font-medium dark:text-slpa-border">
        {t("uploadImagesLabel")}
      </label>

      <div className="mt-2 flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />

        <button
          onClick={() =>
            requestAddImages ? requestAddImages() : inputRef.current?.click()
          }
          disabled={items.length >= REQUIRED_IMAGE_COUNT}
          className="w-full rounded-md border border-dashed px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slpa-border/40 dark:text-slpa-bg dark:hover:bg-slpa-blueDark/10 transition-colors sm:w-auto"
        >
          {t("addImagesBtn")}
        </button>

        <button
          onClick={generateReport}
          className="w-full rounded-md border border-slpa-blue px-4 py-2 text-sm font-medium text-slpa-blue hover:bg-slpa-blue/5 dark:border-slpa-gold dark:text-slpa-gold dark:hover:bg-slpa-gold/10 transition-colors sm:w-auto"
        >
          Generate Report
        </button>

        <button
          onClick={submitToDatabase}
          disabled={!canSubmit}
          className="w-full rounded-md bg-slpa-gold px-4 py-2 text-sm font-medium text-black hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          {t("submitBtn")}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slpa-border">
        Report requires Container ID and exactly {REQUIRED_IMAGE_COUNT} images (
        {items.length}/{REQUIRED_IMAGE_COUNT} selected).
      </p>

      {items.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium dark:text-slpa-bg">
              {t("uploadedImagesTitle")} ({items.length})
            </p>

            <div className="text-sm text-slate-500">
              {t("totalDamages")}:{" "}
              <span className="font-semibold text-slate-800 dark:text-slpa-bg">
                {totalDamages}
              </span>
            </div>
          </div>

          <ul className="mt-3 space-y-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between rounded-md border border-slpa-border bg-white px-3 py-2 dark:bg-slpa-text dark:border-slpa-border/20"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slpa-bg">
                    {it.file.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {t("statusLabel")}:{" "}
                    <span
                      className={
                        it.status === "done"
                          ? "text-green-700"
                          : it.status === "detecting"
                          ? "text-amber-700"
                          : it.status === "error"
                          ? "text-red-700"
                          : "text-slate-600 dark:text-slpa-border"
                      }
                    >
                      {it.status === "done"
                        ? t("statusDone")
                        : it.status === "detecting"
                        ? t("statusDetecting")
                        : it.status === "error"
                        ? "error"
                        : t("statusReady")}
                    </span>
                    {" · "}
                    {t("damagesLabel")}:{" "}
                    <span className="font-semibold dark:text-slpa-bg">
                      {it.damages.length}
                    </span>
                  </p>
                  {it.detectedContainerNumber && (
                    <p className="text-xs text-green-700 dark:text-green-400">
                      OCR Container ID: {it.detectedContainerNumber}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => removeItem(it.id)}
                  className="ml-3 text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {items.length === 0 && (
        <div className="mt-5 rounded-md border border-dashed bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slpa-text dark:border-slpa-border/20 dark:text-slpa-border">
          {t("uploadPromptLeft")}
        </div>
      )}
    </Card>
  );
}
