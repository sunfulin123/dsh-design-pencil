//! Resolve Present's pointer targets in the same coordinate system as the painted page.
use std::collections::HashMap;

use jian_scene::layout_scene::{LayoutScene, SceneNode};
use op_editor_core::prototype::PrototypeGraph;

/// Authored x/y omit stack layout offsets. Keep the graph's reactions and replace
/// its provisional hit rectangles once the host has a resolved layout scene.
pub fn resolve_prototype_hit_bounds(graph: &mut PrototypeGraph, scene: &LayoutScene) {
    fn collect<'a>(nodes: &'a [SceneNode], index: &mut HashMap<&'a str, &'a SceneNode>) {
        for node in nodes {
            index.insert(&node.id, node);
            collect(&node.children, index);
        }
    }
    for (page_index, page) in scene.pages.iter().enumerate() {
        let mut index = HashMap::new();
        collect(&page.children, &mut index);
        for screen in graph.screens.iter().filter(|s| s.page_index == page_index) {
            let Some(root) = index.get(screen.id.as_str()) else {
                continue;
            };
            let origin = root.bounds.origin;
            if let Some(hotspots) = graph.hotspots_by_screen.get_mut(&screen.id) {
                for spot in hotspots {
                    if let Some(node) = index.get(spot.node_id.as_str()) {
                        let r = node.aggregate_bounds();
                        spot.local_rect = (
                            r.origin.x - origin.x,
                            r.origin.y - origin.y,
                            r.size.x,
                            r.size.y,
                        );
                    }
                }
            }
        }
    }
}
