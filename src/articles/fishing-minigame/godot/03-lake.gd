# lake.gd
class_name Lake
extends CanvasLayer

signal cast
signal landed(fish: FishKind)
signal closed

enum { READY, CHARGE, FLY, WAIT, BITE, FIGHT, CAUGHT, LOST }
var state := READY
var clock := 0.0  # seconds in this state
var far := 0.0    # how far out the cast goes, 0 to 1
var blocked := true

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS  # paused or not
	layer = 10  # in front of your own menus
	water.position.y = SURFACE

func _physics_process(delta: float) -> void:
	if blocked:  # the press that opened the lake is still down
		blocked = Input.is_action_pressed("fish")
		return
	var pressed := Input.is_action_just_pressed("fish")
	var held := is_held(pressed)
	clock += delta
	match state:
		READY:
			if pressed: go(CHARGE)
		CHARGE:  # out, a rest at the far end, then back
			far = minf(1.0, pingpong(clock * tuning.meter, 1.3))
			if not held: go(FLY)
		FLY:
			if clock >= 0.55: land()
		WAIT:
			if pressed: go(READY)  # too soon
			elif clock >= bite_at: go(BITE)
			elif nibbles and clock >= nibbles[0]: nibble()
		BITE:
			if pressed: go(FIGHT)
			elif clock >= tuning.hook_window: go(LOST)
		FIGHT:
			fight.step(held, delta)
			if speak: call_out()
			if fight.caught >= 1.0: go(CAUGHT)
			elif fight.caught <= 0.0: go(LOST)
		CAUGHT, LOST:
			if pressed and clock >= 1.0: closed.emit()
