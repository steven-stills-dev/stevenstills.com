# lake.gd
const DEPTHS := [0.0, 0.3, 0.6, 0.88]  # where each size starts
@export var kinds: Array[FishKind]      # every fish in the lake
var kind: FishKind
var bite_at := 0.0
var nibbles := []

func land() -> void:
	var near := kinds.filter(func(k): return DEPTHS[k.size] <= far)
	kind = near.pick_random()
	bite_at = randf_range(1.6, 4.2)
	nibbles.clear()
	for i in randi_range(0, 3):
		nibbles.append(randf_range(0.4, bite_at - 0.35))
	nibbles.sort()
	water.splash(spot(), 250.0)
	go(WAIT)

func nibble() -> void:
	nibbles.pop_front()
	water.splash(spot(), 70.0)
