# Require scoped Talkdesk Cobalt source and API evidence without duplicating recipe prose in the model context.

Record-Version: 2
Task-ID: 32888d83-45c1-4492-b5bc-e3de39f6d5d4
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T05:42:05.388401+00:00
Type: fix-bug
Status: complete

## Context

Require scoped Talkdesk Cobalt source and API evidence without duplicating recipe prose in the model context.

## Changes

Require the bound Talkdesk DESIGN, matching recipe contract and project source, used official APIs, and relevant Extension APIs and source before Cobalt JSX. Keep evidence references across review and revision. Add `cobalt-lookup --id <id> --paths-only` and `--packages <pkg,pkg>` for exact official imports. Align bundled and generated guidance with that lookup and treat failed reads as missing evidence.

## Validation

- Built the Node engine and the web/WASM bundle in a separate source tree. Passed all 37 focused runtime, Cobalt export and Chromium review tests with `DSH_E2E_CHROME=1` and zero skips.
- The existing SS Dev candidate ran a real-provider Cobalt list task. It opened the bound DESIGN and list recipe, read several Extension files, and used lookup metadata without opening official component API files. It ran a single Chromium development review with three sessions and reached the live acceptance prompt.
- Resolving the same eight exact IDs with full and path-only output measured 23,727 bytes versus 9,897 bytes in the isolated build.
- The first candidate reached a native Preview and exercised search, filtering and details. It read Toolbar but guessed an invalid Tag API path and proceeded after the failure. Added exact package-name resolution and replayed from a fresh chat after switching the existing SS Dev profile to candidate `0.8.5-synapse.24`, manifest SHA-256 `d5200f212a946a65f9026271f2373424ee6456de9dedfc92978c2b43d9cc4a07`. Before writing business JSX, the final replay read the bound DESIGN once, the ListPage contract and local recipe, seven official API references (including Tag), and the APIs and local source of seven relevant Extensions. Review added distinct Dropdown and viewport provider sections for a change without replaying earlier evidence. The task reached the acceptance prompt on the same native Preview tab after exercising search, status filtering, and details. Chromium checked the 1440px and 648px layouts in one launch. The original dev server at port 4318 retained its PID and returned HTTP 200.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Confirm the bound Cobalt style and read the actual documented APIs before authoring; a failed lookup leaves a gap.",
      "sha256": "3f9cbf43c8b65e47008b8f50286ba014af05830837a85fda5991fccf75d68dac"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Resolve official documentation in one package-name lookup, with unknown package names surfaced explicitly.",
      "sha256": "32b648c06e8a25a281f125bed0e4cf0ece9d391cf12ecdb549a7879d85cefb40"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Full output remains the exact-ID default for existing callers. The bounded authoring workflow depends on the agent following the selected reference paths. The byte comparison measures lookup output for matching IDs. It does not quantify model tokens across different browser and tool traces. The native replay uses synthetic data in separate test chats. The app test preserves the existing Dev profile and the original application server at port 4318.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "2198358058249c84ed8d5afbb4109dc82f9e2893f667c53afeceeecb49119e87",
      "after": "ac85a4b741b826162e14301d33683444f3bc15373fa74f88601b66774e09cd0c"
    },
    {
      "path": "docs/kb/product.md",
      "before": "7403124100300ed78fe8f968e436221345703ff3c3869edfafc0e72c43a6ec21",
      "after": "3f9cbf43c8b65e47008b8f50286ba014af05830837a85fda5991fccf75d68dac"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "df170e2e1f704fbbd59468ce397a8be2fc59daac2dc6470a1a8d23b42b20c09e",
      "after": "32b648c06e8a25a281f125bed0e4cf0ece9d391cf12ecdb549a7879d85cefb40"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "fcecbbdabc0744fc01b77f2f659a9ea2dcbd0cecaf11eb78dc7177812f67990d",
      "after": "d3a2f3e6511277baccbabf67d63aa7b8619e858d2d31384760a8f7b9101833a8"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "2198358058249c84ed8d5afbb4109dc82f9e2893f667c53afeceeecb49119e87",
      "after": "ac85a4b741b826162e14301d33683444f3bc15373fa74f88601b66774e09cd0c"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/app-page/README.md",
      "before": "400d996d7f617b253089b5a753e02c60c678f9a8b5ed5086ba648e4bc27c9cf1",
      "after": "a7d67ccab8eeda952ca77d596f336b0f41741243fa5b8aff74f993e5b20fa5bb"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/badge/README.md",
      "before": "0e0365c7742f15c40a3b2dcb1425127ddf8c4142cc2ec03c91a024891ddf6eb7",
      "after": "a1f00a09ddc5d89bcaf44049e328723b6be7c9d86f841a9f24df52e70c4dd0b0"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/basic-table/README.md",
      "before": "fa709a8329310c0b957092fa964e96a2a9da1d5620efd45916a94d7c3c4b2c71",
      "after": "3c3b23c552a7ca1b12214606fee42f1cb3ce24d502d1f5678d00a3eae4f27a0b"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/button/README.md",
      "before": "4e1821f48083ab1f115c6a50a6a1359557d0476843dc14eca24d699b97b25a7f",
      "after": "1c000333d37268b48f3dbbba3f0d138b5e03b2c5959443359c55055b897ad2e4"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/card/README.md",
      "before": "14ad5f326e90c5d352f40dde28c3b76d4a8eaabeab45254272019116060acdfa",
      "after": "030d11c09ad97b0df25537c0f3546beba7fb57576401299803d1a7e0ea255693"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/chip-group/README.md",
      "before": "3a3acf9ef2efcef9ddbcc9d16e9ca0ae61788aa7f663c8365db5491fd2ee6c92",
      "after": "a50e9322123ea0dab8bcd753ff68a7b7fdb7dcbc2c8c84424bcf979b0feed9ca"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/choice/README.md",
      "before": "c6bccee012d1e032e54a9f904b6cca231cbe6577919b7254cf9bffe218b429a9",
      "after": "cc23ec90f18d1be91e8e93b7c98586292f569d3b144d53d3b4045ef1c77bbca8"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/collapse/README.md",
      "before": "e10546051a285f23a80d06a5db2e7a94338ae1d3a02be1e95de245910cf67e85",
      "after": "399c918c98be86166c7dd13512e51f2be0ce1f370263998ab81ea66db7544d83"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/confirm-modal/README.md",
      "before": "c4a1737fce4d1f54613a42023a6af43b0fd2315b4ecf40121a5555624ab4999f",
      "after": "84af2f7eadcfda3018981ebf48c2429c77f0aff8ad900884d93fdd666e611ce3"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-picker/README.md",
      "before": "4346e6a23c7f90bdfc80f25d8b7adc2ff8fc92c4f0fa5f3a02e978f8ee2426d0",
      "after": "b048f10298f3203e8240055052db773665cb938672e9bcc334eacf00eaf4a706"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-range-picker/README.md",
      "before": "474b0296ca20d7f2311a90c6362488b8db8ba930cbe628ed96c806c02b4bfcb5",
      "after": "d42b1d9c0d4d7b6660ca26b79dfb1c7aff2727a8eb87167c93df7e09fffa6b5f"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-time-picker/README.md",
      "before": "3aa0652b0b8ddafb8d07ecef9cb5d7418b7e14f6f8f16820e648b44788edefa3",
      "after": "7df86b4ab0e7981e80e6ab2d0ebafdc4e09fcc44fffdd8ce21e53fdb3ad68adb"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/dialog/README.md",
      "before": "9adfa9dd53e0f54057899c326d2c2f53b20b8709b53679b0f2fe77558db97742",
      "after": "899c5c67cfcd2e4d977ff8090c65410269eaa8c36a122a7192c6b22e613d9f12"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/dropdown/README.md",
      "before": "9ed34b0bc1a79df1a04deedf431cfb48c4e80c29b737780693cfeb0cdda25278",
      "after": "475e3067eb78cc94b2bca2e876b00eb035d3a9e7385a5faa70ad0d411fea46a3"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/form-field/README.md",
      "before": "a5bb0875c76d649edddcd03cffc74099d83a70906d132799714f442c25951091",
      "after": "779dc1735530f4171ea29bda7719526ac33f46f032556a71ce347e775485c46e"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/input/README.md",
      "before": "752b2aa2c47b077e7bd2aa0819fa806d1566ea10c54b82067536328247867147",
      "after": "47fa9f6e298d611347bbb2478664b520b6e215df58c0894b9ccf045c3b20d225"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/interactive-message/README.md",
      "before": "d26726a50b1b5e6b56c046f64e7e25a94eb3664ead3a309471d9988eb18febec",
      "after": "3b18788d291688f238fd4a0deb9db47be342e533c108c0c2c4eec4b1a6113e35"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/multi-dropdown/README.md",
      "before": "b13b07a59be3e2a603d5dc8e87d52b653f1b8f8cdc77ed09ca0563c9665de2dd",
      "after": "de166caf216006f22fac3df8d732ecbda901f51087833da5a089881b1ea72d07"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/popup-trigger/README.md",
      "before": "010705e4d698eaa3770b79836510ebeeff29ab5af70ea5c4f19d61e0c22af1fb",
      "after": "852c21b1f97231a55dc17c4d8bfa11f230e7b099f96668fca1fcdf0e635557e8"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/select-group/README.md",
      "before": "f322ca2168e2d394a82312bec15991f7489dd234574fcb092b9037e2fcbeb7f5",
      "after": "9563795ddbcd7616c32501fa7262deaa7a595d7888b42b50e6956ccaa1fe0fe4"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/side-panel/README.md",
      "before": "21551bd5948fc7aebe82000e25053b2e6aa3d61bc0b399f30e4ebd6a94c928b4",
      "after": "0243e8ae36f9b4cc5303eb8b47beeb14ca74d3778854f3ff3793057013e89860"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/stepper/README.md",
      "before": "ad3eaf27d9f8d3760f0af0ab7c7c7be6bd50c7ef41d6a434751c33c7346be220",
      "after": "64427525be1047af623ead3ab0cc6e7533ce9a489e2a1ea491ac2b5cb90d323c"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/textarea/README.md",
      "before": "f32a9f536336013ef8f955cb8bf95e79c293c345e783e11ec7a719cfb1aa65af",
      "after": "af5fb9f2c73af3fcd51d20cf9f45eb3aa2aa2204a626132ad0287695c3461a3d"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/time-select-input/README.md",
      "before": "6c149b0a4dfc44143c9f086bc2ab1893d3524bc1faafd50671c1162c595fda19",
      "after": "b3da643df89f4eada6c84e74adb38bd6bd8645ce11984afe6b633e9d00263576"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/timezone-dropdown/README.md",
      "before": "27693c8190918b27c525e414e7882c51edff4124833765bfcea687fb48be684e",
      "after": "47c691267ab09e4145f434d320b96db2e4d8065e83a9f0e930876b2ea0d62911"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/toolbar-wrapper/README.md",
      "before": "8f694d52c0833cf56127737c5f7f8612250cbbc671ef60bbf6bb0f39af611004",
      "after": "bc1957eb03b9d9fdba340a2808e8647aeb5413d71386799e60e6c6ca2c987b30"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/typography/README.md",
      "before": "2ed3aab55727ccd850008e1cc1ce35408740737c752e2960c15a3c2302f57095",
      "after": "06842e05a739f984227bf5fccf5a395d25c51c27391cb6e82a8f813cd51deaf2"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/upload-file/README.md",
      "before": "172007c1613cb2a06d54e65f0c6efe2d55399ebb9f691589d1eb000bee38654d",
      "after": "50156be45c4bcdc2defe0f85cf16c2724c0346a26fbb2b3d23fcd2cb7d1fde4c"
    },
    {
      "path": "packages/talkdesk-cobalt/reference/AI-INDEX.md",
      "before": "918041082aa7d790358b80e8c01f0a0f879043785841998009ee94d72b58a4a5",
      "after": "c84c70dde5e534d02eb2aa2864a20d94588b854f78b96397ae8ad513603dc81b"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/03-read-the-bundled-cobalt-reference.md",
      "before": "50e7b8bc3998fac28dbea714d1c7b2bcb4efe8e4312cf6d62739c9cc5690bcde",
      "after": "724548cd4affd89141c548e35ac63f45e9101a2214899585db28fc01d18bda12"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/06-local-cobalt-extensions-and-executable-recipes.md",
      "before": "d2048a36892537e6f95658e3d9d17a38983e78605e225c4c3c5eff47ccd45534",
      "after": "92d078907f884f89272ebd334d88af55ccccd5b8bf05c6958c1ac6b068151079"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/page-authoring.md",
      "before": "b856e9b4c02b13baf976702f9d935abda3c42e7c643704f45d9cb6b9e9129c50",
      "after": "1165c0aabd27bf8a27eb1d1ef4950f69586be4e8b886c14a375feb8cd8984b87"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt/INDEX.md",
      "before": "a415d2098d08adc112dec61eb6a5f7d372b14b25b894627219193c713a79c7c5",
      "after": "f0e950b20961a7a2bc1cd86b0e9e308a607b8388e68d71f40b7cb5b4d9d937eb"
    },
    {
      "path": "packages/talkdesk-cobalt/test/export.test.mjs",
      "before": "c89182916287b6080ec99bc07050a3f9c70abf539ddf461904b9320e4e5e3f5f",
      "after": "79a794f5e59e2a6e1510c09e5ad336f7b5e612bca75d1bcca53bf2e3ff7174e9"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/authoring-index.mjs",
      "before": "2f8914dc7fffa90d2da6188c3a6bfb180d469dd700a5ed04f9e4afc920ec5f6d",
      "after": "8791bcf5a6ea7430ae4ddd75eb03a0ee46c517f7a79876523405d8801dbc108f"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/cobalt-lookup.mjs",
      "before": "e0851b36e8c8b10a1bbe6e1548c4aaeecdac9535e054869262b05eeadde407ee",
      "after": "5592e9dabdd03ebbe260e6a2417d271416b4bd78f2fd55ceefa2ecaf0f93f3f3"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/cobalt-source-templates.mjs",
      "before": "5df71ea6d76e40cc59a51ba2baaddab43efcb035342fc9b5e1644212760b513f",
      "after": "51409d35d073114a9f029eb4f720e46d5cd7a07cf5808d065139164b0dfc706a"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/component-index.mjs",
      "before": "1ee6e21def1544c27d0eb73cff59d71c43f06c9c7a1913206e6b0ffcd164d44b",
      "after": "7426b8335780f7e8e0bfeb83623ddfb90bbbbb84e2f62c44bf3e68d4ff1e91e7"
    }
  ]
}
```

Completed-At: 2026-12-06T06:15:45.051410+00:00
