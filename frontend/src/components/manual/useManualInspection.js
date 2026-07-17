import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { REQUIRED_IMAGE_COUNT } from "./constants";
import { detectDamage } from "./detectDamage";
import { getApiBaseUrl } from "../../utils/api";

export function useManualInspection() {
  const [containerId, setContainerId] = useState("");
  const [items, setItems] = useState([]);
  const [hoveredDamage, setHoveredDamage] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [selectedDamage, setSelectedDamage] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [newBoxLabel, setNewBoxLabel] = useState("manual");

  const inputRef = useRef(null);

  const totalDamages = useMemo(
    () => items.reduce((sum, it) => sum + (it.damages?.length || 0), 0),
    [items]
  );

  const canSubmit =
    Boolean(containerId.trim()) &&
    items.length > 0 &&
    items.every((it) => it.status === "done");

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    alert("[addFiles DEBUG] called with " + files.length + " files");
    if (files.length === 0) return;

    const remainingSlots = REQUIRED_IMAGE_COUNT - items.length;
    if (remainingSlots <= 0) {
      alert("[addFiles DEBUG] No remaining slots! items=" + items.length);
      toast.warning(`You can upload a maximum of ${REQUIRED_IMAGE_COUNT} images.`);
      return;
    }

    let acceptedFiles = files;
    if (files.length > remainingSlots) {
      acceptedFiles = files.slice(0, remainingSlots);
      toast.warning(
        `Some images were skipped because only ${REQUIRED_IMAGE_COUNT} images are allowed.`
      );
    }

    alert("[addFiles DEBUG] Creating " + acceptedFiles.length + " items...");

    const newOnes = acceptedFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
      damages: [],
      status: "ready",
      error: null,
    }));

    setItems((prev) => [...prev, ...newOnes]);

    alert("[addFiles DEBUG] Items added to state. Starting detection...");

    setItems((prev) =>
      prev.map((p) =>
        newOnes.find((n) => n.id === p.id) ? { ...p, status: "detecting" } : p
      )
    );

    for (const newOne of newOnes) {
      setItems((current) =>
        current.map((p) =>
          p.id === newOne.id ? { ...p, status: "detecting" } : p
        )
      );

      try {
        alert("[addFiles DEBUG] Calling detectDamage for: " + (newOne.file?.name || "unknown") + " (" + Math.round((newOne.file?.size || 0) / 1024) + "KB). API URL: " + getApiBaseUrl());
        const result = await detectDamage(newOne.file);
        alert("[addFiles DEBUG] detectDamage SUCCESS! damages=" + (result.damages?.length || 0));
        const detectedContainerNumber = (result.container_number || "")
          .trim()
          .toUpperCase();

        if (detectedContainerNumber) {
          setContainerId((current) => {
            if (current.trim()) return current;
            toast.info(`Container ID auto-detected: ${detectedContainerNumber}`);
            return detectedContainerNumber;
          });
        }

        setItems((current) =>
          current.map((p) =>
            p.id === newOne.id
              ? {
                ...p,
                damages: (result.damages || []).map((d) => ({
                  ...d,
                  id: crypto.randomUUID(),
                  source: "predicted",
                })),
                detectedContainerNumber,
                containerNumberCandidates:
                  result.container_number_candidates || [],
                containerNumberOcrError:
                  result.container_number_ocr_error || null,
                debugImages: result.debug_images || null,
                status: "done",
              }
              : p
          )
        );
      } catch (err) {
        alert("[addFiles DEBUG] detectDamage FAILED: " + (err.message || err));
        toast.error(err.message || "Detection failed");
        setItems((current) =>
          current.map((p) =>
            p.id === newOne.id
              ? { ...p, status: "error", error: err.message }
              : p
          )
        );
      }
    }
    alert("[addFiles DEBUG] All detection complete!");
  };

  const addFilesRef = useRef(addFiles);
  addFilesRef.current = addFiles;

  const base64ToFile = (image) => {
    try {
      const dataUrl = image.base64.startsWith("data:")
        ? image.base64
        : `data:${image.mimeType || "image/jpeg"};base64,${image.base64}`;
      const [header, raw] = dataUrl.split(",");
      const mime =
        (header.match(/data:([^;]+);/) || [])[1] ||
        image.mimeType ||
        "image/jpeg";
      const binary = atob(raw || "");
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return new File([bytes], image.name || "expo-upload.jpg", { type: mime });
    } catch (e) {
      alert("[WebView] base64ToFile error: " + e.message);
      throw e;
    }
  };

  useEffect(() => {
    // --- Legacy bulk receiver (kept for backwards compat) ---
    const receiveImages = (images) => {
      try {
        if (!Array.isArray(images) || images.length === 0) return;
        const files = images.map(base64ToFile);
        addFilesRef.current(files);
      } catch (e) {
        alert("[WebView] receiveImages error: " + e.message);
      }
    };

    window.__expoReceiveImages = receiveImages;

    // --- New single-image batch protocol ---
    // Expo sends images one at a time to avoid WebView payload size limits.
    // Flow: batch-start(N) → N × single-image → batch-end(N)
    let batchBuffer = [];
    let expectedTotal = 0;

    window.__expoBatchStart = (total) => {
      alert('[WebView DEBUG] batch-start received! total=' + total);
      batchBuffer = [];
      expectedTotal = total;
    };

    window.__expoReceiveSingleImage = (image, batch) => {
      try {
        alert('[WebView DEBUG] single-image received! name=' + (image?.name || '?') + ' buffer=' + (batchBuffer.length + 1) + '/' + (batch?.total || expectedTotal));
        batchBuffer.push(image);
        if (batchBuffer.length >= (batch?.total || expectedTotal)) {
          alert('[WebView DEBUG] All images received! Converting and processing...');
          const files = batchBuffer.map(base64ToFile);
          batchBuffer = [];
          expectedTotal = 0;
          addFilesRef.current(files);
        }
      } catch (e) {
        alert("[WebView] receiveSingleImage error: " + e.message);
      }
    };

    window.__expoBatchEnd = (total) => {
      // Safety net: if images haven't been processed yet, process now
      if (batchBuffer.length > 0) {
        try {
          const files = batchBuffer.map(base64ToFile);
          batchBuffer = [];
          expectedTotal = 0;
          addFilesRef.current(files);
        } catch (e) {
          alert("[WebView] batchEnd error: " + e.message);
        }
      }
    };

    // --- Event listeners (fallbacks for injection) ---
    const onMessage = (event) => {
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.type === "EXPO_IMAGES" && Array.isArray(data.images)) {
          receiveImages(data.images);
        }
      } catch {
        // ignore
      }
    };

    const onCustom = (event) => receiveImages(event.detail);

    const onSingleImage = (event) => {
      const { image, batch } = event.detail || {};
      if (image) {
        window.__expoReceiveSingleImage(image, batch);
      }
    };

    const onBatchStart = (event) => {
      window.__expoBatchStart(event.detail);
    };

    const onBatchEnd = (event) => {
      window.__expoBatchEnd(event.detail);
    };

    window.addEventListener("message", onMessage);
    document.addEventListener("message", onMessage);
    window.addEventListener("expo-images", onCustom);
    window.addEventListener("expo-image-single", onSingleImage);
    window.addEventListener("expo-batch-start", onBatchStart);
    window.addEventListener("expo-batch-end", onBatchEnd);

    return () => {
      delete window.__expoReceiveImages;
      delete window.__expoBatchStart;
      delete window.__expoReceiveSingleImage;
      delete window.__expoBatchEnd;
      window.removeEventListener("message", onMessage);
      document.removeEventListener("message", onMessage);
      window.removeEventListener("expo-images", onCustom);
      window.removeEventListener("expo-image-single", onSingleImage);
      window.removeEventListener("expo-batch-start", onBatchStart);
      window.removeEventListener("expo-batch-end", onBatchEnd);
    };
  }, []);

  const requestAddImages = () => {
    const remaining = REQUIRED_IMAGE_COUNT - items.length;
    if (remaining <= 0) {
      toast.warning(`You can upload a maximum of ${REQUIRED_IMAGE_COUNT} images.`);
      return;
    }

    // Expo WebView: native picker (HTML <input type="file"> is unreliable here)
    if (window.ReactNativeWebView?.postMessage) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: "PICK_IMAGES", max: remaining })
      );
      return;
    }

    inputRef.current?.click();
  };

  const handleFileUpload = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found?.url) URL.revokeObjectURL(found.url);
      return prev.filter((p) => p.id !== id);
    });

    if (editingItemId === id) {
      setEditingItemId(null);
      setSelectedDamage(null);
      setIsDrawing(false);
    }
  };

  const clearAll = () => {
    items.forEach((it) => it.url && URL.revokeObjectURL(it.url));
    setItems([]);
    setEditingItemId(null);
    setSelectedDamage(null);
    setIsDrawing(false);
  };

  const updateDamage = (itemId, damageId, patch) => {
    setItems((current) =>
      current.map((it) => {
        if (it.id !== itemId) return it;
        return {
          ...it,
          damages: (it.damages || []).map((d) =>
            d.id === damageId ? { ...d, ...patch } : d
          ),
        };
      })
    );
  };

  const deleteDamage = (itemId, damageId) => {
    setItems((current) =>
      current.map((it) => {
        if (it.id !== itemId) return it;
        return {
          ...it,
          damages: (it.damages || []).filter((d) => d.id !== damageId),
        };
      })
    );
    if (
      selectedDamage?.itemId === itemId &&
      selectedDamage?.damageId === damageId
    ) {
      setSelectedDamage(null);
    }
    if (
      hoveredDamage?.itemId === itemId &&
      hoveredDamage?.damageId === damageId
    ) {
      setHoveredDamage(null);
    }
  };

  const addManualBox = (itemId, box) => {
    const newId = crypto.randomUUID();
    const label = (newBoxLabel || "").trim() || "manual";
    setItems((current) =>
      current.map((it) => {
        if (it.id !== itemId) return it;
        return {
          ...it,
          damages: [
            ...(it.damages || []),
            { id: newId, label, confidence: 1, box, angle: 0, source: "manual" },
          ],
        };
      })
    );
    setSelectedDamage({ itemId, damageId: newId });
  };

  const toggleEditing = (itemId) => {
    setIsDrawing(false);
    setSelectedDamage(null);
    setHoveredDamage(null);
    setEditingItemId((cur) => (cur === itemId ? null : itemId));
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "Delete" && e.key !== "Backspace") return;
      if (!editingItemId) return;
      if (!selectedDamage) return;
      if (selectedDamage.itemId !== editingItemId) return;
      e.preventDefault();

      const { itemId, damageId } = selectedDamage;
      setItems((current) =>
        current.map((it) => {
          if (it.id !== itemId) return it;
          return {
            ...it,
            damages: (it.damages || []).filter((d) => d.id !== damageId),
          };
        })
      );
      setSelectedDamage(null);
      setHoveredDamage(null);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingItemId, selectedDamage]);

  return {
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
    addFiles,
    handleFileUpload,
    requestAddImages,
    removeItem,
    clearAll,
    updateDamage,
    deleteDamage,
    addManualBox,
    toggleEditing,
  };
}
