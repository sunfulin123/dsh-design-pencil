//! `get_design_prompt` MCP parity tests.

use std::collections::BTreeMap;

use super::{get_design_prompt_snapshot, McpTool, ToolErrorCode, ToolOutcome};

#[test]
fn design_tools_guide_is_discoverable_and_included_in_full_prompt() {
    let state = op_editor_core::EditorState::new();
    for section in ["all", "design-tools"] {
        let args = BTreeMap::from([("section".into(), section.into())]);
        match get_design_prompt_snapshot(&state).call(&args) {
            ToolOutcome::Ok(out) => {
                let prompt = out.get("designPrompt").unwrap();
                assert!(prompt.contains("tool_search"));
                assert!(prompt.contains("set_instance_properties"));
                assert!(prompt.contains("reset_instance_properties"));
                assert!(prompt.contains("update_slot"));
                assert!(prompt.contains("delete_slot"));
                assert!(prompt.contains("set_component_behaviour"));
                assert!(prompt.contains("export_code"));
                assert!(prompt.contains("zoom_percent"));
                assert!(prompt.contains("Unicode scalars"));
                assert!(prompt.contains("does NOT follow moved endpoints"));
                for keyword in [
                    "inspect_figma_node",
                    "get_figma_import_status",
                    "resume_figma_import",
                    "compare_figma_fidelity",
                    "FIGMA_TIMEOUT",
                ] {
                    assert!(prompt.contains(keyword), "{keyword}");
                }
            }
            other => panic!("expected design tools guide, got {other:?}"),
        }
    }
}

#[test]
fn get_design_prompt_defaults_to_all_and_lists_sections() {
    let state = op_editor_core::EditorState::new();

    match get_design_prompt_snapshot(&state).call(&BTreeMap::new()) {
        ToolOutcome::Ok(out) => {
            assert_eq!(out.get("section"), Some(&"all".to_string()));
            assert!(out
                .get("availableSections")
                .is_some_and(|sections| sections.contains("\"layout\"")));
            assert!(out
                .get("designPrompt")
                .is_some_and(|prompt| prompt.contains("OpenPencil")));
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}

#[test]
fn guidance_sections_are_not_served_and_unknown_sections_are_rejected() {
    let state = op_editor_core::EditorState::new();
    let ToolOutcome::Ok(out) = get_design_prompt_snapshot(&state).call(&BTreeMap::new()) else {
        panic!("expected the default prompt");
    };
    assert!(out.get("version").is_none());
    for id in ["layout", "design-tools", "variables"] {
        assert!(
            out["availableSections"].contains(&format!("\"{id}\"")),
            "{id}"
        );
    }
    for id in [
        "op-design",
        "op-design-review",
        "planning",
        "quality",
        "mobile",
        "guidelines",
        "copywriting",
        "overflow",
    ] {
        assert!(
            !out["availableSections"].contains(&format!("\"{id}\"")),
            "{id}"
        );
        let args = BTreeMap::from([("section".into(), id.into())]);
        assert!(
            matches!(
                get_design_prompt_snapshot(&state).call(&args),
                ToolOutcome::Err(ToolErrorCode::InvalidArgument, _)
            ),
            "{id}"
        );
    }
}

#[test]
fn get_design_prompt_full_uses_rust_mcp_element_compatibility_note() {
    let state = op_editor_core::EditorState::new();

    match get_design_prompt_snapshot(&state).call(&BTreeMap::new()) {
        ToolOutcome::Ok(out) => {
            let prompt = out.get("designPrompt").expect("prompt");
            assert!(prompt.contains("RUST MCP ELEMENT TOOL COMPATIBILITY"));
            assert!(prompt.contains("operations"));
            assert!(!prompt.contains("add_section_header_v1"));
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}

#[cfg(feature = "script")]
#[test]
fn get_design_prompt_elements_section_is_script_first_and_edits_with_operations() {
    let state = op_editor_core::EditorState::new();
    let mut args = BTreeMap::new();
    args.insert("section".into(), "elements".into());

    match get_design_prompt_snapshot(&state).call(&args) {
        ToolOutcome::Ok(out) => {
            let prompt = out.get("designPrompt").expect("prompt");
            assert!(prompt.contains("batch_design"));
            assert!(prompt.contains("batch_design.script"));
            assert!(prompt.contains("script-first"));
            assert!(prompt.contains("I(parent, nodeObject)"));
            assert!(prompt.contains("K(\"starter/<id>\""));
            assert!(prompt.contains("batch_design.operations"));
            assert!(prompt.contains("ONLY to edit existing nodes"));
            assert!(prompt.contains("Do not create fresh UI trees with `I()` in operations"));
            assert!(prompt.contains("U(nodeId, patchJson)"));
            assert!(prompt.contains("C(sourceId, parent"));
            assert!(prompt.contains("R(nodeId, nodeJson)"));
            assert!(prompt.contains("G(slotIdOrBinding"));
            assert!(prompt.contains("target must exist and have zero children"));
            assert!(prompt.contains("accepted only on a parent that declares layout"));
            assert!(prompt.contains("never overlays"));
            assert!(prompt.contains("Size the appended binding"));
            assert!(!prompt.contains("add_card_row_v1"));
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}

#[cfg(not(feature = "script"))]
#[test]
fn get_design_prompt_without_script_engine_builds_trees_with_operation_inserts() {
    let state = op_editor_core::EditorState::new();
    let mut args = BTreeMap::new();
    args.insert("section".into(), "elements".into());

    match get_design_prompt_snapshot(&state).call(&args) {
        ToolOutcome::Ok(out) => {
            let prompt = out.get("designPrompt").expect("prompt");
            assert!(prompt.contains("operations-first"));
            assert!(prompt.contains("binding=I(parent, nodeJson)"));
            assert!(prompt.contains("`batch_design.script` and `K()` UIKit calls are rejected"));
            assert!(prompt.contains("U(nodeId, patchJson)"));
            assert!(prompt.contains("target must exist and have zero children"));
            assert!(!prompt.contains("script-first"));
            assert!(!prompt.contains("Do not create fresh UI trees with `I()` in operations"));
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}

#[test]
fn design_prompt_teaches_visual_verification_and_executed_examples() {
    let state = op_editor_core::EditorState::new();
    match get_design_prompt_snapshot(&state).call(&BTreeMap::new()) {
        ToolOutcome::Ok(out) => {
            let prompt = out.get("designPrompt").expect("prompt");
            for needle in [
                "get_screenshot",
                "fall back to snapshot_layout plus get_design_quality",
                "Never describe a screenshot you did not receive",
                "calc($space-base * 2)",
                r#""kind":"switch""#,
                "innerRadius",
                "fillRule",
            ] {
                assert!(prompt.contains(needle), "missing {needle}");
            }
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}

#[test]
fn get_design_prompt_uses_document_design_md_for_style_section() {
    let mut state = op_editor_core::EditorState::new();
    state.doc.design_md = Some(op_editor_core::parse_design_md(
        "# Design System: Aurora\n\n\
         ## Visual Theme\nCalm minimal.\n\n\
         ## Color Palette\n- **Primary** (#3366FF) - accent buttons",
    ));
    let mut args = BTreeMap::new();
    args.insert("section".into(), "style".into());

    match get_design_prompt_snapshot(&state).call(&args) {
        ToolOutcome::Ok(out) => {
            assert_eq!(out.get("section"), Some(&"style".to_string()));
            let prompt = out.get("designPrompt").expect("prompt");
            assert!(prompt.contains("DESIGN SYSTEM (from design.md):"));
            assert!(prompt.contains("VISUAL THEME: Calm minimal."));
            assert!(prompt.contains("Primary (#3366FF)"));
        }
        other => panic!("expected prompt ok, got {other:?}"),
    }
}
