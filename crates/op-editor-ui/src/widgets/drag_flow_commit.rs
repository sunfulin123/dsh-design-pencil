//! Document mutation for a committed multi-selection canvas drop.

use super::drag_flow::plan_drag_commit;
use crate::layout_scene::LayoutScene;
use jian_ops_schema::node::PenNode;
use op_editor_core::drag_mutators::{auto_layout_direction, parent_of, DragDropTarget};
use op_editor_core::{EditorState, NodeId, PenNodeExt};

/// A multi-selection shares one drop target, with an insertion point among unselected siblings.
pub(super) fn commit_selection_drop(
    state: &mut EditorState,
    scene: &LayoutScene,
    dx: f64,
    dy: f64,
    excluded: &[NodeId],
) -> bool {
    use op_editor_core::walkers::{find_node, find_parent_and_index};

    fn ordered_roots(nodes: &[PenNode], selected: &[NodeId], out: &mut Vec<NodeId>) {
        for node in nodes {
            let id = NodeId::new(node.id_str());
            if selected.contains(&id) && !node.canvas_locked() {
                out.push(id);
            } else if let Some(children) = node.children() {
                ordered_roots(children, selected, out);
            }
        }
    }

    let roots = state.active_children();
    let mut ids = Vec::new();
    ordered_roots(roots, &state.selection.set, &mut ids);
    ids.retain(|id| state.is_subtree_unlocked(id));
    let Some(anchor) = ids
        .iter()
        .find(|id| **id == state.selection.anchor)
        .or(ids.first())
    else {
        return false;
    };
    let excluded = [excluded, &ids].concat();
    let Some(plan) = plan_drag_commit(state, scene, anchor, dx, dy, &excluded) else {
        return false;
    };
    let Some(target) = plan.target else {
        return super::drag_flow_clip::keep_selection_inside_clip(state, scene, &ids);
    };
    let (parent, index) = match &target {
        DragDropTarget::Container {
            parent_id, index, ..
        } => (Some(parent_id.clone()), *index),
        DragDropTarget::PageRoot { index } => (None, *index),
    };
    let sibling_nodes = parent
        .as_ref()
        .and_then(|id| find_node(roots, id))
        .and_then(|node| node.children())
        .map_or(roots, Vec::as_slice);
    let before = sibling_nodes
        .iter()
        .filter(|node| !ids.iter().any(|id| id.as_str() == node.id_str()))
        .nth(index)
        .map(|node| NodeId::new(node.id_str()));
    let Some(page) = scene.active_page() else {
        return false;
    };
    let moves: Vec<_> = ids
        .into_iter()
        .filter_map(|id| {
            let mut bounds = page.find(id.as_str())?.aggregate_bounds();
            if parent_of(roots, &id)
                .as_ref()
                .and_then(|p| find_node(roots, p))
                .and_then(auto_layout_direction)
                .is_some()
            {
                bounds.origin.x += dx as f32;
                bounds.origin.y += dy as f32;
            }
            Some((id, bounds))
        })
        .collect();

    let mut changed = false;
    for (id, bounds) in moves {
        let roots = state.active_children();
        let Some((source_parent, source_index)) = find_parent_and_index(roots, &id) else {
            continue;
        };
        let siblings = parent
            .as_ref()
            .and_then(|p| find_node(roots, p))
            .and_then(|n| n.children())
            .map_or(roots, Vec::as_slice);
        let mut index = before
            .as_ref()
            .and_then(|marker| siblings.iter().position(|n| n.id_str() == marker.as_str()))
            .unwrap_or(siblings.len());
        if source_parent == parent && source_index < index {
            index -= 1;
        }
        let destination = match &target {
            DragDropTarget::Container {
                parent_id,
                parent_abs_x,
                parent_abs_y,
                ..
            } => DragDropTarget::Container {
                parent_id: parent_id.clone(),
                parent_abs_x: *parent_abs_x,
                parent_abs_y: *parent_abs_y,
                index,
            },
            DragDropTarget::PageRoot { .. } => DragDropTarget::PageRoot { index },
        };
        changed |= state.move_node_to_drop_target(
            &id,
            destination,
            bounds.origin.x as f64,
            bounds.origin.y as f64,
            bounds.size.x as f64,
            bounds.size.y as f64,
        );
    }
    changed
}
