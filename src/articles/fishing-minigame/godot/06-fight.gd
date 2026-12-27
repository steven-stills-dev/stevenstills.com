# fight.gd
var target := 0.0
var velocity := 0.0
var fastest := 0.0
var turns := 0.0  # changes of mind a second
var reach := 0.0
var idle := 0.0   # seconds spent at the bottom or the top

func _init(kind: FishKind, numbers: Dictionary) -> void:
	tuning = numbers
	var extra := kind.hard - 1
	tall = tuning.tall - 0.02 * extra
	fastest = tuning.speed + tuning.speed_step * extra
	turns = tuning.turns + tuning.turns_step * extra
	reach = 0.15 + 0.12 * kind.hard
	height = tall / 2.0
	target = height

func swim(delta: float) -> void:
	if randf() < turns * delta:
		var next := height + randf_range(-reach, reach)
		target = clampf(next, 0.0, 1.0)
	var want := clampf((target - height) * 4.0, -fastest, fastest)
	velocity = lerpf(velocity, want, 6.0 * delta)
	height = clampf(height + velocity * delta, 0.0, 1.0)
	var down := low < 0.05
	var up := low + tall > 0.95
	idle = idle + delta if down or up else 0.0
	if idle > 2.0 and inside():  # the dash
		var by := randf_range(0.3, 0.5)
		target = minf(0.9, height + by) if down else maxf(0.1, height - by)
