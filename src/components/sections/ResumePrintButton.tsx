"use client";

import { useEffect } from "react";

export default function ResumePrintButton() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      window.print();
    }
  }, []);
  return <button type="button" onClick={() => window.print()}>Print / Save PDF</button>;
}
