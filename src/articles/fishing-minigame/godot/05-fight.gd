# fight.gd: heights run from 0 at the bottom to 1 at the top
class_name Fight

const DRAG := 2.0
const GIVE := 0.1  # how far the liquid stretches to hold a fish
var tuning: Dictionary
var low := 0.0      # the bottom edge of the liquid
var speed := 0.0
var tall := 0.0
var height := 0.0   # where the fish is
var caught := 0.25  # 0 is gone and 1 is landed

func step(held: bool, delta: float) -> void:
	speed += (tuning.lift if held else -tuning.fall) * delta
	speed *= 1.0 - DRAG * delta
	low += speed * delta
	var top := 1.0 - tall
	if low < 0.0:
		low = 0.0
		speed *= -0.35  # a bounce off the bottom
	elif low > top:
		low = top
		speed *= -0.15
	swim(delta)
	caught += (0.2 if inside() else -tuning.loss) * delta

func inside() -> bool:
	return height >= low - GIVE and height <= low + tall + GIVE
