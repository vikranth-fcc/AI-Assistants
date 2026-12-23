import { useRestoreFocusTarget } from '@fluentui/react-components';

/**
 * Spread the result on the control that opens a Drawer, so focus returns to it when the drawer
 * closes: `<Button {...useDrawerOpener()}>`.
 */
export const useDrawerOpener = useRestoreFocusTarget;
