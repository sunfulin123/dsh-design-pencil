//! Group / ungroup mutators (`Cmd+G` / `Cmd+Shift+G` parity).
//!
//! Both operations work on siblings, including children of an active frame.

use crate::id_allocator::{IdAllocError, IdAllocator, SequentialIdAllocator};
use crate::node_id::NodeId;
use crate::pen_node_ext::{make_group, PenNodeExt};
use crate::state::EditorState;
use crate::walkers::{find_node, find_node_mut, find_parent_and_index, translate_subtree};
use jian_ops_schema::node::PenNode;

impl EditorState {
    /// Wrap the current selection in a fresh `Group` node inserted
    /// at the position of the first selected sibling. Returns `None`
    /// when the selection is empty or spans parents.
    pub fn group_selected(&mut self, next_id: &mut u64) -> Option<NodeId> {
        let mut allocator = SequentialIdAllocator::for_document(&self.doc, *next_id).ok()?;
        let result = self
            .group_selected_with_allocator(&mut allocator)
            .ok()
            .flatten();
        if result.is_some() {
            *next_id = allocator.next_counter();
        }
        result
    }

    /// Allocator-aware form of [`Self::group_selected`].
    pub fn group_selected_with_allocator(
        &mut self,
        allocator: &mut dyn IdAllocator,
    ) -> Result<Option<NodeId>, IdAllocError> {
        if self.selection.set.is_empty() {
            return Ok(None);
        }
        let roots = self.active_children();
        let Some((parent, _)) = find_parent_and_index(roots, &self.selection.set[0]) else {
            return Ok(None);
        };
        let mut indices = Vec::with_capacity(self.selection.set.len());
        for id in &self.selection.set {
            let Some((current_parent, index)) = find_parent_and_index(roots, id) else {
                return Ok(None);
            };
            if parent != current_parent || !self.is_subtree_unlocked(id) {
                return Ok(None);
            }
            indices.push(index);
        }
        indices.sort_unstable();
        let flow = parent.as_ref().and_then(|id| {
            let container = match find_node(roots, id)? {
                PenNode::Frame(frame) => &frame.container,
                PenNode::Group(group) => &group.container,
                PenNode::Rectangle(rect) => &rect.container,
                _ => return None,
            };
            use jian_ops_schema::node::container::LayoutMode;
            match &container.layout {
                Some(LayoutMode::Horizontal | LayoutMode::Vertical) => Some((
                    container.layout.clone(),
                    container.gap.clone(),
                    container.align_items.clone(),
                )),
                _ => None,
            }
        });
        let mut live = self.collect_node_ids();
        let group_id = allocator.allocate(&mut live)?;
        let Some(children) = siblings_mut(self.active_children_mut(), parent.as_ref()) else {
            return Ok(None);
        };
        let insert_at = indices[0];
        // Drain in reverse so removal indices stay valid.
        let mut taken: Vec<PenNode> = Vec::with_capacity(indices.len());
        for idx in indices.iter().rev() {
            taken.push(children.remove(*idx));
        }
        taken.reverse();
        let mut group = make_group(group_id.clone().into(), "Group", taken);
        if let (PenNode::Group(group), Some((layout, gap, align_items))) = (&mut group, flow) {
            group.container.layout = layout;
            group.container.gap = gap;
            group.container.align_items = align_items;
        }
        children.insert(insert_at, group);
        self.selection.set = vec![group_id.clone()];
        self.selection.anchor = group_id.clone();
        Ok(Some(group_id))
    }

    /// Replace the selected `Group` node with its children inline.
    /// Keep free-layout children in their visible positions.
    pub fn ungroup_selected(&mut self) -> bool {
        if self.selection.set.len() != 1 {
            return false;
        }
        let target = self.selection.anchor.clone();
        if !self.is_subtree_unlocked(&target) {
            return false;
        }
        let roots = self.active_children();
        let Some((parent, index)) = find_parent_and_index(roots, &target) else {
            return false;
        };
        let flow = parent
            .as_ref()
            .and_then(|id| find_node(roots, id))
            .is_some_and(PenNodeExt::is_auto_layout_container);
        let Some(children) = siblings_mut(self.active_children_mut(), parent.as_ref()) else {
            return false;
        };
        if !children[index].is_group() {
            return false;
        }
        let PenNode::Group(group) = children.remove(index) else {
            unreachable!("checked group");
        };
        let mut inner = group.children.unwrap_or_default();
        if !flow {
            for node in &mut inner {
                translate_subtree(
                    node,
                    group.base.x.unwrap_or_default(),
                    group.base.y.unwrap_or_default(),
                );
            }
        }
        let new_ids: Vec<NodeId> = inner
            .iter()
            .filter_map(|c| NodeId::new_opt(c.id_str()))
            .collect();
        for (k, child) in inner.into_iter().enumerate() {
            children.insert(index + k, child);
        }
        if new_ids.is_empty() {
            self.clear_selection();
        } else {
            self.selection.anchor = new_ids.last().cloned().unwrap();
            self.selection.set = new_ids;
        }
        crate::shared_styles::prune_missing_shared_style_members(&mut self.doc);
        true
    }
}

fn siblings_mut<'a>(
    roots: &'a mut Vec<PenNode>,
    parent: Option<&NodeId>,
) -> Option<&'a mut Vec<PenNode>> {
    match parent {
        Some(parent) => find_node_mut(roots, parent)?.children_mut(),
        None => Some(roots),
    }
}
