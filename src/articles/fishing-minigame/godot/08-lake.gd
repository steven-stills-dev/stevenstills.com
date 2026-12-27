# lake.gd
const JETTY := 180.0  # pixels, in a window 1152 wide and 648 tall
const FAR := 860.0  # leaves room for a fish that's getting away
const SURFACE := 260.0
const BED := 600.0
var fight: Fight
@onready var bob: Polygon2D = $Float
@onready var liquid: ColorRect = $Liquid
@onready var card: ColorRect = $Card
@onready var fish: Polygon2D = $Fish

func spot() -> float:  # where the float is
	return lerpf(JETTY, FAR, far)

func _process(_delta: float) -> void:
	bob.visible = state in [CHARGE, FLY, WAIT, BITE]
	bob.position.x = spot()
	bob.position.y = SURFACE + water.dip[int(spot() / Water.GAP)]
	liquid.visible = state == FIGHT
	card.visible = state == CAUGHT
	fish.visible = state in [FIGHT, CAUGHT]
	if state == FIGHT:
		var x := remap(fight.caught, 0.25, 1.0, spot(), JETTY)
		var y := lerpf(BED, SURFACE, fight.height)
		var top := lerpf(BED, SURFACE, fight.low + fight.tall)
		var end := lerpf(BED, SURFACE, fight.low)
		if fight.inside():  # stretch as far as the fish
			top = minf(top, y)
			end = maxf(end, y)
		fish.position = Vector2(x, y)
		liquid.position = Vector2(x - 60.0, top)
		liquid.size = Vector2(120.0, end - top)
	elif state == CAUGHT:
		fish.position = card.position + card.size / 2.0
