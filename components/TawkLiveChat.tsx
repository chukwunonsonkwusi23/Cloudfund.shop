"use client";

import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { Fab } from "@mui/material";
import { useEffect, useState } from "react";
import MarketplaceChatWidget from "./MarketplaceChatWidget";

type TawkApi = {
  hideWidget?: () => void;
  showWidget?: () => void;
  maximize?: () => void;
  minimize?: () => void;
  onLoad?: () => void;
  onChatMaximized?: () => void;
  onChatMinimized?: () => void;
  customStyle?: {
    visibility: {
      desktop: { position: "br"; xOffset: number; yOffset: number };
      mobile: { position: "br"; xOffset: number; yOffset: number };
    };
  };
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
  }
}

type TawkLiveChatProps = {
  propertyId: string;
  widgetId: string;
};

export default function TawkLiveChat({ propertyId, widgetId }: TawkLiveChatProps) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!propertyId || !widgetId) return;

    let loadTimeout: number | undefined;
    const clearLoadTimeout = () => {
      if (loadTimeout !== undefined) window.clearTimeout(loadTimeout);
    };
    const api = window.Tawk_API || {};
    window.Tawk_API = api;
    api.customStyle = {
      visibility: {
        desktop: { position: "br", xOffset: 24, yOffset: 24 },
        mobile: { position: "br", xOffset: 16, yOffset: 88 },
      },
    };
    api.onLoad = () => {
      clearLoadTimeout();
      window.Tawk_API?.hideWidget?.();
      setReady(true);
    };
    api.onChatMaximized = () => setOpen(true);
    api.onChatMinimized = () => {
      window.Tawk_API?.hideWidget?.();
      setOpen(false);
    };

    const openSupport = () => {
      window.Tawk_API?.showWidget?.();
      window.Tawk_API?.maximize?.();
      setOpen(true);
    };
    window.addEventListener("cloudfund-open-support", openSupport);

    const scriptAlreadyAdded = document.getElementById("tawk-live-chat");
    if (!scriptAlreadyAdded) {
      const script = document.createElement("script");
      script.id = "tawk-live-chat";
      script.src = `https://embed.tawk.to/${encodeURIComponent(propertyId)}/${encodeURIComponent(widgetId)}`;
      script.async = true;
      script.onerror = () => {
        clearLoadTimeout();
        setLoadFailed(true);
      };
      document.body.appendChild(script);
    } else if (api.hideWidget) {
      api.hideWidget();
      setReady(true);
    }
    loadTimeout = window.setTimeout(() => setLoadFailed(true), 8000);

    return () => {
      clearLoadTimeout();
      window.removeEventListener("cloudfund-open-support", openSupport);
    };
  }, [propertyId, widgetId]);

  const toggleSupport = () => {
    if (!ready) return;
    if (open) {
      window.Tawk_API?.minimize?.();
      window.Tawk_API?.hideWidget?.();
      setOpen(false);
      return;
    }

    window.Tawk_API?.showWidget?.();
    window.Tawk_API?.maximize?.();
    setOpen(true);
  };

  if (loadFailed) return <MarketplaceChatWidget />;
  if (open) return null;

  return (
    <Fab
      color="primary"
      aria-label="Open chat with Cloudfund"
      onClick={toggleSupport}
      disabled={!ready}
      sx={{
        position: "fixed",
        zIndex: 1401,
        right: { xs: 16, sm: 24 },
        bottom: { xs: "calc(88px + env(safe-area-inset-bottom))", sm: 24 },
        width: 58,
        height: 58,
        boxShadow: "0 8px 24px rgba(20,55,42,.28)",
      }}
    >
      <ChatBubbleOutlineIcon />
    </Fab>
  );
}
