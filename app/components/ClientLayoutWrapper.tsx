"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import ProductionPopup from "./ProductionPopup";
import WhatsAppFloatingButton from "./WhatsAppFloatingButton";
import AiChatbot from "./AiChatbot";

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);

    // Strip extension-injected attributes (e.g. bis_skin_checked / bis_register) after mount
    const cleanNode = (node: Element | null) => {
      if (!node || node.nodeType !== 1) return;
      for (let i = node.attributes.length - 1; i >= 0; i--) {
        const attr = node.attributes[i].name;
        if (attr.startsWith("bis_") || attr.startsWith("__processed_")) {
          node.removeAttribute(attr);
        }
      }
    };

    const cleanAll = () => {
      cleanNode(document.documentElement);
      document
        .querySelectorAll("[bis_skin_checked], [bis_register]")
        .forEach((el) => cleanNode(el));
    };

    cleanAll();

    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.type === "attributes" && m.target instanceof Element) {
            cleanNode(m.target);
          } else if (m.type === "childList") {
            m.addedNodes.forEach((n) => {
              if (n instanceof Element) {
                cleanNode(n);
                n.querySelectorAll("*").forEach((child) => cleanNode(child));
              }
            });
          }
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ["bis_skin_checked", "bis_register"],
      });
      return () => observer.disconnect();
    }
  }, []);

  return (
    <>
      {!isAdmin && <Header />}

      <div className="flex-1" suppressHydrationWarning>
        {children}
      </div>

      {!isAdmin && <Footer />}
      {hasMounted && !isAdmin && <ProductionPopup />}
      {hasMounted && !isAdmin && <WhatsAppFloatingButton />}
      {hasMounted && !isAdmin && <AiChatbot />}
    </>
  );
}
