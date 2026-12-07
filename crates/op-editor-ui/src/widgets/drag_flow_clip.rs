//! Clip correction for free-positioned selections that stay in their source container.

use op_editor_core::{drag_mutators::parent_of, walkers, EditorState, NodeId};

use super::canvas_tiles::intersect;
use crate::layout_scene::LayoutScene;

/// A drag that stays in the source container must leave the selection visible.
pub fn keep_selection_inside_clip(
    state: &mut EditorState,
    scene: &LayoutScene,
    ids: &[NodeId],
) -> bool {
    let roots = state.active_children();
    let Some(parent) = ids.first().and_then(|id| parent_of(roots, id)) else {
        return false;
    };
    if ids.iter().any(|id| {
        parent_of(roots, id).as_ref() != Some(&parent) || walkers::is_flow_child_of_flex(roots, id)
    }) {
        return false;
    }

    let Some(page) = scene.active_page() else {
        return false;
    };
    let mut clips = std::iter::successors(Some(parent), |id| parent_of(roots, id))
        .filter_map(|id| page.find(id.as_str()))
        .filter(|node| node.clip_content)
        .map(|node| node.bounds);
    let Some(first_clip) = clips.next() else {
        return false;
    };
    let Some(clip) = clips.try_fold(first_clip, intersect) else {
        return false;
    };
    let ids: Vec<String> = ids.iter().map(|id| id.as_str().to_owned()).collect();
    let Some(bounds) = super::canvas_rulers::selection_bounds(scene, &ids, None) else {
        return false;
    };

    let correction = |origin: f32, size: f32, clip_origin: f32, clip_size: f32| {
        if size > clip_size {
            0.0
        } else {
            (origin.clamp(clip_origin, clip_origin + (clip_size - size)) - origin) as f64
        }
    };
    state.translate_selected(
        correction(bounds.origin.x, bounds.size.x, clip.origin.x, clip.size.x),
        correction(bounds.origin.y, bounds.size.y, clip.origin.y, clip.size.y),
    )
}
