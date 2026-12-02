# UI cleanup
New icon sources are native 8×8 Bitsy sprite records in mods/assets/shitsy-icons.bitsy and the separately supplied workshop HTML. The marks were drawn as pixel matrices, not generated images. The smiley is copied exactly from logo.html. The editor registers SVG renditions as native icon resources. Editing the workshop does not automatically rebuild editor resources.

Ctrl+S / Ctrl+Shift+S call native project saving. F5 toggles play outside text fields. Panel size persistence is best-effort for manual resize gestures. Original panel order/visibility uses Bitsy's existing preferences. No undo system added: a safe history implementation requires separate testing.
