import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { toast } from "react-toastify";
import { REQUIRED_IMAGE_COUNT } from "./manual/constants";
import { generateEirPdf } from "./manual/generateEirPdf";
import ManualLeftPanel from "./manual/ManualLeftPanel";
import ManualRightPanel from "./manual/ManualRightPanel";
import { useManualInspection } from "./manual/useManualInspection";

export default function ManualTab() {
  const { t } = useLanguage();
  const {
    containerId,
    setContainerId,
    items,
    hoveredDamage,
    setHoveredDamage,
    editingItemId,
    selectedDamage,
    setSelectedDamage,
    isDrawing,
    setIsDrawing,
    newBoxLabel,
    setNewBoxLabel,
    inputRef,
    totalDamages,
    canSubmit,
    handleFileUpload,
    requestAddImages,
    removeItem,
    clearAll,
    updateDamage,
    deleteDamage,
    addManualBox,
    toggleEditing,
  } = useManualInspection();

  const getReportValidationError = () => {
    if (!containerId.trim()) {
      return "Please enter the Container ID before generating the report.";
    }
    if (items.length !== REQUIRED_IMAGE_COUNT) {
      return `Please upload exactly ${REQUIRED_IMAGE_COUNT} images to generate the report.`;
    }
    if (!items.every((it) => it.status === "done")) {
      return "Damage detection is still running. Please wait until all images are completed.";
    }
    return null;
  };


  const submitToDatabase = async () => {
    if (!canSubmit) return;

    // TODO: Replace with your real API call
    // Example:
    // const form = new FormData();
    // form.append("containerId", containerId);
    // items.forEach((it) => form.append("images", it.file));
    // const res = await fetch("/api/manual-inspections", { method: "POST", body: form });
    // const data = await res.json();

    const payloadPreview = {
      containerId,
      totalDamages,
      images: items.map((it) => ({
        filename: it.file.name,
        damageCount: it.damages.length,
        damages: it.damages,
      })),
    };

    console.log("Submitting payload:", payloadPreview);
    toast.success("Inspection details submitted successfully.");
  };

  const generateReport = async () => {
    const validationError = getReportValidationError();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      await generateEirPdf({ containerId, totalDamages, items });
    } catch (error) {
      console.error("Report generation failed:", error);
      toast.error("Failed to generate the PDF report. Please try again.");
    }
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <ManualLeftPanel
          t={t}
          containerId={containerId}
          setContainerId={setContainerId}
          inputRef={inputRef}
          items={items}
          totalDamages={totalDamages}
          canSubmit={canSubmit}
          clearAll={clearAll}
          handleFileUpload={handleFileUpload}
          requestAddImages={requestAddImages}
          generateReport={generateReport}
          submitToDatabase={submitToDatabase}
          removeItem={removeItem}
        />

        <ManualRightPanel
          t={t}
          items={items}
          totalDamages={totalDamages}
          editingItemId={editingItemId}
          toggleEditing={toggleEditing}
          isDrawing={isDrawing}
          setIsDrawing={setIsDrawing}
          newBoxLabel={newBoxLabel}
          setNewBoxLabel={setNewBoxLabel}
          hoveredDamage={hoveredDamage}
          setHoveredDamage={setHoveredDamage}
          selectedDamage={selectedDamage}
          setSelectedDamage={setSelectedDamage}
          updateDamage={updateDamage}
          deleteDamage={deleteDamage}
          addManualBox={addManualBox}
        />
      </div>
    </>
  );
}
