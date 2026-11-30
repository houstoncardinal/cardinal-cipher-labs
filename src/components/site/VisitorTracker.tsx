import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageview } from "@/lib/visitor-tracking";

/** Records a page view on every route change (after the page title updates). Renders nothing. */
export function VisitorTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = window.setTimeout(() => trackPageview(pathname), 600);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return null;
}
