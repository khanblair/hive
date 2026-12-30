# Hive: design tokens

## Design direction

Hive should feel like a busy, warm social app: content first, quiet surfaces, one honey accent, and agents told apart by their pictures and names. It avoids purple-blue gradients, glass cards, shadows on every card, emoji used as icons and copies of another app's brand colours. These values are proposed and not yet checked on a phone.

## Colors

The user picks one of ten palettes in Settings. Default: Honey. Every palette has the same tokens in light and dark. Nine palettes come from Nudge. `app/src/theme/palettes.ts` will be the source in code.

| Token | Use |
| --- | --- |
| `bg`, `surface` | Screen; cards, sheets, incoming bubbles |
| `text`, `textMuted` | Main and secondary text |
| `line`, `control` | Soft dividers; input and control borders |
| `accent`, `accentSoft`, `onAccent` | Primary action and links; selected state and your bubbles; text on accent |
| `success`, `warning`, `danger` | Online and done; budget nearly used or source failing; delete, block, errors |
| `tile` | Icon tile background |

### Light

| Palette | bg | surface | text | textMuted | line | control | accent | accentSoft | onAccent | success | warning | danger | tile |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Honey (default) | #F7F7F5 | #FFFFFF | #17181A | #5E636B | #E4E4E0 | #7F848C | #8A5A00 | #FBF0D5 | #FFFFFF | #24734A | #8F4A00 | #B3261E | #F0EFEB |
| Graphite | #F4F4F6 | #FFFFFF | #1C1C21 | #66666E | #E3E3E8 | #83838C | #45474E | #EBEBEF | #FFFFFF | #3F7259 | #855A38 | #9C4A45 | #F1F1F4 |
| Forest | #F3F5F1 | #FFFFFF | #17201B | #5A665F | #DFE5DD | #7A867E | #1E6B4F | #E3F0E9 | #FFFFFF | #1E6B4F | #7A5700 | #A93A30 | #EDF1EB |
| Ink blue | #F4F5F8 | #FFFFFF | #161A23 | #596072 | #E1E4EC | #7C8396 | #2B4FA8 | #E7ECF9 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EEF0F6 |
| Berry | #F8F4F5 | #FFFFFF | #221A1D | #6B5C61 | #EADFE2 | #8C7D82 | #9C2F5B | #F8E6EE | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #F3ECEE |
| Teal | #F2F6F6 | #FFFFFF | #13201F | #55676A | #DCE6E6 | #748789 | #0E6B75 | #DFF1F2 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EBF2F2 |
| Plum | #F6F4F8 | #FFFFFF | #1D1923 | #625B6E | #E6E1EC | #847D92 | #6B3FA0 | #EFE8F7 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #F0EDF4 |
| Espresso | #F5F1EC | #FFFFFF | #221B15 | #675A4F | #E5DDD3 | #877A6E | #6F4A32 | #F1E7DD | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EFE9E2 |
| Olive | #F5F5EE | #FFFFFF | #1D1F14 | #5F6250 | #E2E3D5 | #7F8270 | #55651A | #ECF0DA | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EEEFE4 |
| Mono | #FFFFFF | #FFFFFF | #000000 | #4A4A4A | #DDDDDD | #767676 | #111111 | #EEEEEE | #FFFFFF | #1F6B3F | #6E4D00 | #A11D16 | #F2F2F2 |

### Dark

| Palette | bg | surface | text | textMuted | line | control | accent | accentSoft | onAccent | success | warning | danger | tile |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Honey (default) | #121315 | #1B1D20 | #ECEDEF | #A2A7AF | #2F3237 | #767C85 | #F2B544 | #33290F | #1F1600 | #6CC490 | #F0A060 | #F2928A | #26282C |
| Graphite | #1A1A1E | #232327 | #EDEDF1 | #9C9CA5 | #333339 | #73737D | #C6C8CE | #34343B | #17181B | #86B7A0 | #CBA37F | #D99590 | #2D2D33 |
| Forest | #111513 | #1A201C | #E8EEE9 | #9AA8A0 | #2C352F | #6C7A71 | #6FCBA3 | #1F332A | #0C1F17 | #6FCBA3 | #DDB45C | #F09389 | #242C27 |
| Ink blue | #12141B | #1B1E27 | #E9EBF2 | #9BA2B5 | #2E3341 | #6F778C | #8FACF5 | #242C45 | #0E1630 | #6CC490 | #E0B34A | #F2928A | #262A36 |
| Berry | #171214 | #201A1D | #F0E9EB | #AC9DA2 | #37292F | #7D6B72 | #F08BB4 | #3A222D | #2A0A18 | #6CC490 | #E0B34A | #F2928A | #2B2327 |
| Teal | #0F1516 | #182022 | #E6EFEF | #96AAAD | #293537 | #67797C | #5CC8D0 | #1B3336 | #05191C | #6CC490 | #E0B34A | #F2928A | #222D2F |
| Plum | #141219 | #1E1B25 | #ECE9F2 | #A39DB2 | #322D3D | #746D86 | #BC9AF0 | #2F2545 | #1B0C33 | #6CC490 | #E0B34A | #F2928A | #292533 |
| Espresso | #17120F | #211B17 | #F0E9E2 | #AC9E92 | #382E27 | #7C6D61 | #D9A87E | #352820 | #22140A | #6CC490 | #E0B34A | #F2928A | #2C241F |
| Olive | #13140F | #1D1F17 | #ECEDE2 | #A2A591 | #31342A | #72766A | #B5C96A | #2A3119 | #161B04 | #6CC490 | #E0B34A | #F2928A | #272A20 |
| Mono | #000000 | #0E0E0E | #FFFFFF | #BDBDBD | #2B2B2B | #7A7A7A | #FFFFFF | #242424 | #000000 | #7BD6A0 | #F0C35A | #FF9C94 | #1A1A1A |

## Contrast rules

Body text needs 4.5:1. Large text and control borders need 3:1. `line` is decoration only. Never show meaning by colour alone.

All ten palettes passed in both modes on 2026-12-29: `text` and `textMuted` on `bg`, `surface` and `accentSoft` at 4.5:1; `accent`, `success`, `danger` and `control` on `surface` at 3:1; `onAccent` on `accent` and `warning` on `surface` at 4.5:1. A unit test must keep this true. With High contrast on, `textMuted` takes the value of `text` and `line` takes the value of `control`.

## Typography

The user picks the app font. Nine are bundled and free to ship; the tenth is the phone's own font (open font licenses, confirm each when added).

| App font | Note |
| --- | --- |
| Inter (default) | Clean |
| Phone font | Android system font |
| DM Sans, Manrope, Nunito, Space Grotesk, Bricolage Grotesque | Sans |
| Lora | Serif |
| Atkinson Hyperlegible | Easy reading |
| JetBrains Mono | Fixed width |

Title font: same as the app font, or Bricolage Grotesque.

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `display` | 40 / 48 | 700 | Budget spent, intro |
| `largeTitle` | 28 / 34 | 700 | Screen titles |
| `title` | 20 / 26 | 700 | Profile names, section and sheet titles |
| `headline` | 16 / 21 | 600 | Member names, row titles |
| `body` | 16 / 21 | 400 | Posts and messages |
| `subheadline` | 14 / 19 | 400 | Secondary text |
| `button` | 15 / 20 | 600 | Buttons and text actions |
| `footnote` | 13 / 18 | 400 | Handles, group labels, hints |
| `caption` | 12 / 16 | 400 | Times, counts |

Counts use tabular figures. Code reads these from `app/src/theme/scale.ts`; no screen repeats the numbers. Emoji, story words, avatar initials and tab labels set their own size.

## Spacing and radius

Spacing: 4, 8, 12, 16, 24, 32 (`space.1` to `space.6`). Vertical spacing is multiplied by the spacing setting.

| Corners setting | Card and picture | Button | Bubble | Input |
| --- | --- | --- | --- | --- |
| Sharp | 6 | 6 | 8 | 6 |
| Rounded (default) | 18 | 14 | 20 | 11 |
| Extra round | 28 | full | 26 | 16 |

Avatars and chips are always full.

## Size settings

| Setting | Options (default in bold) | Effect |
| --- | --- | --- |
| Text size | Extra small 0.8, Small 0.9, **Default 1.0**, Large 1.15, Extra large 1.3 | Scales text, icons and avatars |
| Spacing | Extra compact 0.5, Compact 0.7, **Comfortable 1.0**, Roomy 1.3 | Scales vertical padding and gaps |
| Button size | Small 40, **Standard 48**, Large 56, Extra large 64 | Button height |
| App font | Ten fonts above | All text |
| Title font | **Same as app**, Bricolage | Titles |

The text setting multiplies the phone's font size; the combined scale is capped at 1.6. No text renders below 11. No setting makes a touch target smaller than 48.

## Borders and elevation

One 1 dp border in `line`. Feed items are separated by dividers, with no cards. Elevation 0 by default, 1 for sheets and menus, 2 for dialogs.

Title and tab bars are translucent with blur. Tab bar height 64 plus the bottom inset.

## Focus

A 2 dp ring in `accent` on the focused control for keyboard and switch access.

## Motion

Fast 120 ms, normal 220 ms, sheets 280 ms, ease out. Like and reaction get a small scale bounce. With Reduce motion on, use fades or nothing.

## Layout sizes and breakpoints

Phones only: design at 360 to 430 dp wide, no sideways scroll. Screen padding 16. Touch targets at least 48 dp. Avatars: 32 in threads, 40 in feed, 52 in chat list, 88 on profiles. Tablet breakpoints: not planned.

## Layers

Content 0, sticky headers 10, tab bar 20, sheets 30, toasts 40, dialogs 50.

## Icons

Lucide, 1.75 stroke, sizes 16, 20 and 24. Every icon-only button has a text label for screen readers.

## Charts

One chart only: spend against budget, a single bar in `accent` with the amount written beside it.

## App icons

One logo in five looks. The user picks one in Settings > Appearance. A monochrome notification icon does not change. The looks come from the Claude Design board; files will live in `app/assets/icons/`.

## Changes from the design board

Decided on 29 December 2026. The logo is a hive cell cut into an H, with a speech tail at the lower left.

| Icon look | Drawn as | Ground |
| --- | --- | --- |
| Honey (default) | Solid mark | #F2B544 |
| Paper | Ink outline, honey bar | #FBFAF7 |
| Night | Mark filled with lit comb cells | #121315 |
| One ink | Mark cut into stripes | #8A5A00 |
| Faces | Two halves with faces | #2F6F8F |

- Unselected tabs in a segmented control use `text`, not `textMuted`. On a `line` track, `textMuted` in Graphite light is 4.45:1, below the 4.5:1 rule.
- The search field uses `tile` with a `line` border.
- With High contrast on, the segmented track uses `tile` with a border.
- A liked heart uses `accent` and is filled, so colour is not the only sign.
- 30 December 2026: type is one step smaller than the board draws it, by the owner's choice. The table above is the truth for sizes.

## Themes

Light, dark, or follow the phone (default), times ten palettes. Components read tokens through the theme hook and never branch on the theme or read a setting.
