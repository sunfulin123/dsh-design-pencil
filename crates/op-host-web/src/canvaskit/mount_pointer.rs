//! Pointer capture keeps drag release routed to CanvasKit across the host iframe.

use std::{cell::RefCell, rc::Rc};

use wasm_bindgen::JsValue;
use web_sys::{EventTarget, HtmlCanvasElement, MouseEvent, PointerEvent};

use crate::listener::{add_listener, now_ms_perf, now_unix_secs, Listener};

use super::inner::CkInner;

pub(super) fn register_pointer_release(
    inner: &Rc<RefCell<CkInner>>,
    canvas: &HtmlCanvasElement,
    win_target: &EventTarget,
    listeners: &mut Vec<Listener>,
) -> Result<(), JsValue> {
    let canvas_target: EventTarget = canvas.clone().into();
    // Retarget release to this iframe when a drag crosses into the host UI.
    {
        let canvas = canvas.clone();
        add_listener::<PointerEvent, _, _>(&canvas_target, "pointerdown", listeners, move |evt| {
            if evt.is_primary() && evt.button() == 0 {
                let _ = canvas.set_pointer_capture(evt.pointer_id());
            }
        })?;
    }
    // Window-level release also covers gestures that did not capture a pointer.
    {
        let inner = inner.clone();
        add_listener::<MouseEvent, _, _>(win_target, "mouseup", listeners, move |evt| {
            if evt.button() != 0 && evt.button() != 1 {
                return;
            }
            if evt.button() == 1 {
                evt.prevent_default();
            }
            finish_canvas_release(&inner, &evt, false);
        })?;
    }
    {
        let inner = inner.clone();
        add_listener::<PointerEvent, _, _>(
            &canvas_target,
            "lostpointercapture",
            listeners,
            move |evt| finish_canvas_release(&inner, evt.as_ref(), true),
        )?;
    }
    Ok(())
}

fn finish_canvas_release(inner: &Rc<RefCell<CkInner>>, evt: &MouseEvent, lost_capture: bool) {
    let Ok(mut b) = inner.try_borrow_mut() else {
        return;
    };
    if lost_capture && !b.host.node_drag_armed() {
        return;
    }
    b.host.set_modifier_shift(evt.shift_key());
    b.host.set_modifier_alt(evt.alt_key());
    b.host.set_clocks(now_ms_perf(), now_unix_secs());
    let (w, h) = b.backend.logical_size();
    if b.host.apply_release_with_viewport(w, h) {
        crate::repaint_coalescer::request();
    }
    if evt.button() == 1 {
        b.host.set_space_pan(false);
    }
    drop(b);
    crate::live_sync_glue::flush_selection_if_changed(inner);
    crate::live_sync_glue::flush_document_if_changed(inner);
}
