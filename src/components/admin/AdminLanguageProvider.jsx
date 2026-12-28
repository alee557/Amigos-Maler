"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { translateAdminText } from "@/lib/adminTranslations";
import styles from "./Admin.module.css";

const AdminLanguage = createContext(null);
const storageKey = "amigos-admin-language";
const attributes = ["aria-label", "title", "placeholder", "alt"];
const ignored = "script, style, textarea, [data-admin-record]";

function translateValue(value, previous, locale) {
  const source = value === previous?.result ? previous.source : value;
  const result = translateAdminText(source, locale);
  return { source, result };
}

export default function AdminLanguageProvider({ children }) {
  const [locale, setLocale] = useState(null);
  const scope = useRef(null);
  const textSources = useRef(new WeakMap());
  const attributeSources = useRef(new WeakMap());

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    const frame = requestAnimationFrame(() => setLocale(saved === "en" ? "en" : "de"));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const root = scope.current;
    const language = locale ?? "de";
    const options = { subtree: true, childList: true, characterData: true, attributeFilter: attributes };

    function translateScope() {
      observer.disconnect();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.nodeValue?.trim() || node.parentElement?.closest(ignored)) continue;
        const entry = translateValue(node.nodeValue, textSources.current.get(node), language);
        textSources.current.set(node, entry);
        if (entry.result !== node.nodeValue) node.nodeValue = entry.result;
      }

      for (const item of root.querySelectorAll(attributes.map(name => "[" + name + "]").join(","))) {
        if (item.closest("[data-admin-record]")) continue;
        const previous = attributeSources.current.get(item) ?? {};
        for (const name of attributes) {
          const value = item.getAttribute(name);
          if (value === null) {
            delete previous[name];
            continue;
          }
          const entry = translateValue(value, previous[name], language);
          previous[name] = entry;
          if (entry.result !== value) item.setAttribute(name, entry.result);
        }
        attributeSources.current.set(item, previous);
      }
      observer.observe(root, options);
    }

    const observer = new MutationObserver(translateScope);
    translateScope();
    return () => observer.disconnect();
  }, [locale]);

  return (
    <AdminLanguage.Provider value={{
      locale: locale ?? "de",
      ready: locale !== null,
      changeLocale(value) {
        window.localStorage.setItem(storageKey, value);
        setLocale(value);
      }
    }}>
      <div ref={scope} className={styles.languageScope} lang={locale ?? "de"} data-i18n-skip>
        {children}
      </div>
    </AdminLanguage.Provider>
  );
}

export function AdminLanguageSwitch() {
  const { locale, ready, changeLocale } = useContext(AdminLanguage);

  return (
    <label className={styles.languageSwitch} data-admin-record>
      <span>{locale === "de" ? "Sprache" : "Language"}</span>
      <select value={locale} disabled={!ready} onChange={event => changeLocale(event.target.value)}>
        <option value="de" lang="de">Deutsch</option>
        <option value="en" lang="en">English</option>
      </select>
    </label>
  );
}

export function useAdminLanguage() {
  const { locale } = useContext(AdminLanguage);
  return { t: (message) => translateAdminText(message, locale) };
}
