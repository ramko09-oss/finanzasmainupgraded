import { useRef, type ReactNode } from 'react';
import { useDialog, useModalOverlay, Overlay, FocusScope, mergeProps } from 'react-aria';
import { useOverlayTriggerState } from 'react-stately';
interface Props { title: string; children: ReactNode; onClose: () => void }
export default function DetailDialog({ title, children, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useOverlayTriggerState({ isOpen: true, onOpenChange: open => { if (!open) onClose(); } });
  const { modalProps, underlayProps } = useModalOverlay({ isDismissable: true }, state, ref);
  const { dialogProps, titleProps } = useDialog({}, ref);
  return <Overlay><div className="dialog-underlay" {...underlayProps}>
    <FocusScope contain restoreFocus autoFocus>
      <div className="card detail-dialog" {...mergeProps(modalProps, dialogProps)} ref={ref}>
        <h2 {...titleProps}>{title}</h2>{children}
        <button className="btn" onClick={onClose}>Cerrar detalle</button>
      </div>
    </FocusScope>
  </div></Overlay>;
}
