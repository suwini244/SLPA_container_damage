
import React, { useState } from "react";
import Card from "./Card";
import CardTitle from "./CardTitle";
import InfoBox from "./InfoBox";
import MiniCard from "./MiniCard";
import { useLanguage } from "../contexts/LanguageContext";

export default function AutomaticTab({ isConnected, setIsConnected, isDetecting, setIsDetecting }) {
  const { t } = useLanguage();
  const [cameraUrl, setCameraUrl] = useState("");

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left */}
        <Card>
          <CardTitle>{t("autoTitle")}</CardTitle>

          <label className="mt-4 block text-sm font-medium dark:text-slpa-border">
            {t("cctvUrlLabel")}
          </label>
          <input
            value={cameraUrl}
            onChange={(e) => setCameraUrl(e.target.value)}
            placeholder={t("cctvPlaceholder")}
            className="mt-1 w-full rounded-md border border-slpa-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:border-slpa-border dark:text-slpa-bg dark:placeholder-slpa-border/50"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => setIsConnected(true)}
              className="w-full rounded-md bg-slpa-blueDark px-4 py-2 text-sm font-medium text-white hover:bg-slpa-blue dark:bg-slpa-blue dark:hover:bg-slpa-blueDark sm:w-auto"
            >
              {t("connectBtn")}
            </button>
            <button
              onClick={() => setIsDetecting(true)}
              disabled={!isConnected}
              className="w-full rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-slpa-border dark:text-slpa-bg hover:bg-slate-50 dark:hover:bg-slpa-blueDark/10 sm:w-auto"
            >
              {t("startDetectionBtn")}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <InfoBox title={t("cameraStatusTitle")} value={isConnected ? t("connected") : t("notConnected")} />
            <InfoBox title={t("detectionStatusTitle")} value={isDetecting ? t("running") : t("stopped")} />
          </div>
        </Card>

        {/* Right */}
        <Card>
          <CardTitle>{t("livePreviewTitle")}</CardTitle>
          <div className="mt-4 flex h-[300px] items-center justify-center rounded-md border border-dashed bg-slate-100 text-sm text-slate-500 dark:bg-slpa-text dark:border-slpa-border dark:text-slpa-border">
            {isConnected ? t("liveStreamPlaceholder") : t("connectToPreview")}
          </div>
        </Card>
      </div>

      {/* Bottom actions */}
      <div className="grid gap-6 md:grid-cols-3">
        <MiniCard
          title={t("miniCard1Title")}
          desc={t("miniCard1Desc")}
        />
        <MiniCard
          title={t("miniCard2Title")}
          desc={t("miniCard2Desc")}
        />
        <MiniCard
          title={t("miniCard3Title")}
          desc={t("miniCard3Desc")}
        />
      </div>
    </>
  );
}
