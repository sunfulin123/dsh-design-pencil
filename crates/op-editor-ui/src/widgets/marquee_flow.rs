//! Marquee-release commit shared by the native and web widget hosts.
//!
//! Their `widget_host/click.rs` / `widget_host/release_input.rs` twins
//! carried this screen→doc rect walk plus the additive / replace
//! selection branch as byte-identical copies. It is pure `EditorState`
//! mutation over a `LayoutScene` query, so it lives here and each host
//! keeps a thin forwarding method.

use op_editor_core::host_drag_state::MarqueeDragState;
use op_editor_core::{
    walkers::{self, find_node},
    EditorState, NodeId, PenNodeExt,
};

use crate::layout_scene::{LayoutScene, SceneNode};
use crate::widgets::host_canvas_geometry::canvas_doc_point_unclamped;
use crate::{Rect, SceneTextAlign};
use jian_core::layout::measure::estimate_text_size_weighted;

/// 2 screen-px marquee threshold (TS `useMarqueeStart`). Measured in
/// SCREEN pixels so it stays consistent regardless of canvas zoom.
const MARQUEE_THRESHOLD_PX: f32 = 2.0;

/// Whether `m` cleared the drag threshold — below it the gesture was a
/// click without a drag and the marquee commits nothing.
pub fn marquee_dragged(m: &MarqueeDragState) -> bool {
    let screen_dx = (m.current_screen_x - m.start_screen_x).abs();
    let screen_dy = (m.current_screen_y - m.start_screen_y).abs();
    screen_dx >= MARQUEE_THRESHOLD_PX || screen_dy >= MARQUEE_THRESHOLD_PX
}

/// Start a marquee on the empty body of an editable container, or through default-locked
/// Workspace chrome when the pointer is over the adjacent business content.
pub fn marquee_container(
    state: &EditorState,
    scene: &LayoutScene,
    hit_path: &[String],
    point: crate::Point2D,
) -> Option<NodeId> {
    let nodes = state.active_children();
    let page = scene.active_page()?;
    let mut parent = None;
    let mut in_workspace = false;
    for id in hit_path {
        let node_id = NodeId::new(id);
        let node = find_node(nodes, &node_id)?;
        if walkers::workspace_chrome(nodes, node) && walkers::canvas_node_locked(nodes, node) {
            let siblings = find_node(nodes, parent.as_ref()?)?.children()?;
            return siblings
                .iter()
                .filter(|node| {
                    !walkers::workspace_chrome(nodes, node)
                        && !walkers::canvas_node_locked(nodes, node)
                })
                .find(|node| {
                    node.children().is_some()
                        && page.find(node.id_str()).is_some_and(|n| {
                            let b = n.bounds;
                            point.x >= b.origin.x
                                && point.x <= b.origin.x + b.size.x
                                && point.y >= b.origin.y
                                && point.y <= b.origin.y + b.size.y
                        })
                })
                .map(|node| NodeId::new(node.id_str()));
        }
        in_workspace |= super::drag_flow::is_workspace_scaffold(nodes, node);
        parent = Some(node_id);
    }

    let id = parent?;
    let node = find_node(nodes, &id)?;
    if in_workspace
        && page
            .find(id.as_str())
            .is_some_and(|text| outside_text_line(text, point.x))
    {
        return hit_path
            .iter()
            .rev()
            .skip(1)
            .map(NodeId::new)
            .find(|parent| {
                find_node(nodes, parent).is_some_and(|frame| {
                    frame.children().is_some() && !walkers::canvas_node_locked(nodes, frame)
                })
            });
    }
    ((in_workspace || state.editor_ui.entered_container.as_ref() == Some(&id))
        && node.children().is_some_and(|children| !children.is_empty())
        && node.is_container()
        && !walkers::canvas_node_locked(nodes, node)
        && !state.is_selected(&id))
    .then_some(id)
}

/// Give obvious blank space beside a plain label to the marquee. Keep a
/// font-size margin around the estimated line and preserve complex text hits.
fn outside_text_line(node: &SceneNode, x: f32) -> bool {
    let Some(text) = node.text.as_deref() else {
        return false;
    };
    if !text.is_ascii()
        || text.contains('\n')
        || !node.text_runs.is_empty()
        || node.rotation != 0.0
        || node.flip_x
    {
        return false;
    }
    let font_size = if node.font_size > 0.0 {
        node.font_size
    } else {
        13.0
    };
    let (width, _) = estimate_text_size_weighted(text, font_size, node.font_weight);
    let width = (width + node.letter_spacing.max(0.0) * text.len() as f32).min(node.bounds.size.x);
    let spare = node.bounds.size.x - width;
    let left = node.bounds.origin.x
        + match node.text_align {
            SceneTextAlign::Left | SceneTextAlign::Justify => 0.0,
            SceneTextAlign::Center => spare * 0.5,
            SceneTextAlign::Right => spare,
        };
    x < left - font_size || x > left + width + font_size
}

/// Convert a marquee drag (screen space) into a doc-space rect, ask the
/// resolved scene which nodes overlap it, and either replace or extend
/// the selection.
///
/// Returns `true` when the selection changed, so the host marks dirty.
/// Callers must have refreshed their `LayoutScene` — the hit query reads
/// it, not the document.
///
/// The `additive` branch is ADD-only: every hit joins the set and
/// already-selected hits stay selected (TS shift-marquee parity, which
/// never removes). A non-additive marquee that hit nothing leaves the
/// selection alone — the empty-marquee clear already happened at press
/// time.
///
/// The tail always runs `sync_entered_container_with_selection`: a
/// marquee selection landing outside the entered container steps out of
/// it (the selection-outside-exits rule). Only the native twin carried
/// this; the web twin's omission was a drift, and the sync is a no-op
/// unless a container is actually entered — which the web host reaches
/// through the same `clear_selection_on_empty_canvas_press` seam.
pub fn commit_marquee_selection(
    state: &mut EditorState,
    scene: &LayoutScene,
    m: &MarqueeDragState,
) -> bool {
    if !marquee_dragged(m) {
        return false;
    }
    let p0 = canvas_doc_point_unclamped(state, m.start_screen_x, m.start_screen_y);
    let p1 = canvas_doc_point_unclamped(state, m.current_screen_x, m.current_screen_y);
    let rect = Rect::xywh(
        p0.x.min(p1.x),
        p0.y.min(p1.y),
        (p1.x - p0.x).abs(),
        (p1.y - p0.y).abs(),
    );
    let mut ids = if let Some(parent) = &m.container {
        let Some(node) = scene
            .active_page()
            .and_then(|page| page.find(parent.as_str()))
        else {
            return false;
        };
        state.editor_ui.entered_container = Some(parent.clone());
        node.children
            .iter()
            .filter(|node| {
                let b = node.aggregate_bounds();
                !node.hidden
                    && !node.locked
                    && (b.size.x > 0.0 || b.size.y > 0.0)
                    && b.origin.x + b.size.x >= rect.origin.x
                    && rect.origin.x + rect.size.x >= b.origin.x
                    && b.origin.y + b.size.y >= rect.origin.y
                    && rect.origin.y + rect.size.y >= b.origin.y
            })
            .map(|node| node.id.clone())
            .collect()
    } else {
        scene.nodes_intersecting_doc_rect(rect)
    };
    ids.retain(|id| state.is_editable(&NodeId::new(id)));
    let changed = if m.additive {
        for id in ids {
            let ec_id = NodeId::new(&id);
            if !state.is_selected(&ec_id) {
                state.toggle_selection(ec_id);
            }
        }
        true
    } else if !ids.is_empty() {
        // Replace with the hit set; anchor = last hit.
        let ec_ids: Vec<NodeId> = ids.iter().map(NodeId::new).collect();
        let anchor = ec_ids.last().cloned().unwrap_or(NodeId::NONE);
        state.selection.set = ec_ids;
        state.selection.anchor = anchor;
        true
    } else {
        false
    };
    state.sync_entered_container_with_selection();
    changed
}
