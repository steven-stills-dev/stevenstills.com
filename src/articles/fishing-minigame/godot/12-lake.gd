# lake.gd
static var easier := false
static var toggle := false  # press to lift and press again to drop
static var speak := false
static var shaking := true
var tuning := Tuning.EASIER if easier else Tuning.NORMAL
var lifting := false
var said := ""

func is_held(pressed: bool) -> bool:
	if not toggle:
		return Input.is_action_pressed("fish")
	if pressed:
		lifting = not lifting
	return lifting

func call_out() -> void:
	var gap := fight.height - fight.low - fight.tall / 2.0
	var way := "up" if gap > 0.0 else "down"
	if absf(gap) < 0.05 or way == said:
		return
	var voices := DisplayServer.tts_get_voices_for_language("en")
	if voices.is_empty():
		return
	said = way
	DisplayServer.tts_speak(way, voices[0], 50, 1.0, 1.5, 0, true)
