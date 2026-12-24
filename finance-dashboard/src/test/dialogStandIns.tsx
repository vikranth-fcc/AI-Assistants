// Plain stand-ins for Fluent's modal surfaces. In jsdom, Fluent's focus trap can leave an open
// dialog marked aria-hidden, so tests cannot find it by role. The real ones are tested in
// src/components and in the browser tests.
import { createContext, use, useEffect, useRef, type ReactNode } from 'react';

const Close = createContext<() => void>(() => undefined);

export function DialogStandIn(props: {
  open: boolean;
  onOpenChange: (event: unknown, data: { open: boolean }) => void;
  children: ReactNode;
}) {
  if (!props.open) return null;
  return (
    <Close
      value={() => {
        props.onOpenChange(null, { open: false });
      }}
    >
      {props.children}
    </Close>
  );
}

export function SurfaceStandIn(props: { 'aria-label'?: string; children: ReactNode }) {
  const close = use(Close);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    surface.current?.focus();
  }, []);
  return (
    <div
      role="dialog"
      tabIndex={-1}
      ref={surface}
      aria-label={props['aria-label']}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      {props.children}
    </div>
  );
}

export function DrawerStandIn(props: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <DialogStandIn open={props.open} onOpenChange={props.onClose}>
      <SurfaceStandIn aria-label={props.title}>
        <button type="button" onClick={props.onClose}>
          Close
        </button>
        {props.children}
      </SurfaceStandIn>
    </DialogStandIn>
  );
}
