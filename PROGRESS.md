# Trajectory Studio
Current | M4 · Turn navigation and session switching
Next | Test live updates and analysis shortcuts
Blockers | Native panel rendering has not been verified
## M1 Foundation
- [x] Independent plugin installed alongside upstream · 57295d7
- [x] Local MCP summary returned 18 records in the initial check
## M2 Conversation layout
- [x] Compact timeline and inspector · ed3075f
- [x] Responsive divider at 320, 390, 760 and 1150 px · 4123026
## M3 Event inspection
- [x] Tool payload and result behind explicit opt-in · 4c4366b
- [x] Message preview, raw text and source with HTML escaping · b27ea49
## M4 Session navigation
- [ ] Jump to a turn in the loaded timeline
- [ ] Verify session changes reset turn state
## M5 Live monitoring
- [ ] Verify the live view entry in the demo
- [ ] Confirm a new synthetic event reaches the live view
## M6 Analysis
- [ ] Jump to the slowest timed tool in the filtered events
- [ ] Verify failures and analytics switching
## M7 Performance
- [ ] Preserve timeline nodes when changing inspector tabs
- [ ] Exercise a large synthetic session
## M8 Release
- [ ] Rebuild, run browser checks and verify the installed MCP resource
- [ ] Verify rendering in a native Codex panel
