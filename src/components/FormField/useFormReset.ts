import { useEffect, useRef, type RefObject } from "react";

/** Keeps custom/uncontrolled UI in sync with native and external form resets. */
export function useFormReset<T extends { form: HTMLFormElement | null }>(ref: RefObject<T>, reset: () => void, formId?: string) {
  const latest = useRef(reset);
  latest.current = reset;
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    let mounted = true;
    const onReset = (event: Event) => queueMicrotask(() => {
      if (mounted && !event.defaultPrevented) latest.current();
    });
    form.addEventListener("reset", onReset);
    return () => { mounted = false; form.removeEventListener("reset", onReset); };
  }, [ref, formId]);
}
