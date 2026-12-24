import {
  Button,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  OverlayDrawer,
  useRestoreFocusSource,
} from '@fluentui/react-components';
import { useLayoutEffect, type ReactNode } from 'react';
import { t } from '@/i18n';
import './Drawer.css';

interface DrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  /** `wide` for emails and other long content. */
  readonly size?: 'medium' | 'wide';
}

/**
 * A panel that slides in on the side where text ends. It keeps focus inside while open, closes
 * with Escape, and returns focus to the control that opened it (mark that control with
 * `useDrawerOpener`). If that control is gone, for example an order that was just approved, focus
 * goes to the heading of the section it was in.
 */
export function Drawer({ open, onClose, title, children, footer, size = 'medium' }: DrawerProps) {
  const restoreFocus = useRestoreFocusSource();
  // Runs before the drawer takes focus, so the active element is still the opener.
  useLayoutEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const heading = opener?.closest('section')?.querySelector<HTMLElement>('h1, h2') ?? null;
    return () => {
      // After React has removed what is going away.
      window.setTimeout(() => {
        if (opener?.isConnected === true || heading?.isConnected !== true) return;
        heading.tabIndex = -1;
        heading.focus();
      });
    };
  }, [open]);
  return (
    <OverlayDrawer
      {...restoreFocus}
      open={open}
      onOpenChange={(_, data) => {
        if (!data.open) onClose();
      }}
      position="end"
      size={size === 'wide' ? 'large' : 'medium'}
      className="fd-drawer"
    >
      <DrawerHeader>
        <DrawerHeaderTitle
          action={
            <Button appearance="subtle" className="fd-touch" onClick={onClose}>
              {t('common.close')}
            </Button>
          }
        >
          {title}
        </DrawerHeaderTitle>
      </DrawerHeader>
      <DrawerBody className="fd-drawer__body">{children}</DrawerBody>
      {footer !== undefined && <DrawerFooter>{footer}</DrawerFooter>}
    </OverlayDrawer>
  );
}
