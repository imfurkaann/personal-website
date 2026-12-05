export type StepKey = "research" | "code" | "bug" | "deploy";

const paths: Record<StepKey, string> = {
  research: "M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM15 15l5 5",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  bug: "M12 9.5v9M8.5 7.5a3.5 3.5 0 0 1 7 0M7 12H3.5M20.5 12H17M7.5 16.5l-3 2M16.5 16.5l3 2M7.5 9.5l-3-2M16.5 9.5l3-2M12 9a5 5 0 0 1 5 5v1a5 5 0 0 1-10 0v-1a5 5 0 0 1 5-5Z",
  deploy: "M12 17V4M6.5 9.5 12 4l5.5 5.5M4.5 20h15",
};

/** Adım ikonu: tek çizgili SVG, rengini metinden alır. Dekoratif. */
export function StepIcon({ step, className }: { step: StepKey; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[step]} />
    </svg>
  );
}

/** Başlığın solundaki dört yönlü ok imi. Dekoratif. */
export function MoveMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 3.5v17M3.5 12h17M9.2 6.3 12 3.5l2.8 2.8M9.2 17.7l2.8 2.8 2.8-2.8M6.3 9.2 3.5 12l2.8 2.8M17.7 9.2l2.8 2.8-2.8 2.8" />
    </svg>
  );
}
