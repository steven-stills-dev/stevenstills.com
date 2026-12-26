# water.gd
class_name Water
extends Node2D

const GAP := 8.0  # pixels between columns
const SIZE := Vector2(1600.0, 700.0)  # fills wide and tall screens
var dip := PackedFloat32Array()  # pixels below rest, by column
var speed := PackedFloat32Array()

func _ready() -> void:
	dip.resize(int(SIZE.x / GAP) + 1)
	speed.resize(dip.size())

func splash(x: float, push: float) -> void:
	for i in speed.size():
		var away := absf(i * GAP - x) / 40.0
		speed[i] += push * maxf(0.0, 1.0 - away * away)

func _physics_process(delta: float) -> void:
	var last := dip.size() - 1
	for i in dip.size():
		var sides := dip[maxi(i - 1, 0)] + dip[mini(i + 1, last)]
		var pull := 1500.0 * (sides - 2.0 * dip[i]) - 14.0 * dip[i]
		speed[i] += (pull - 1.7 * speed[i]) * delta
	for i in dip.size():
		dip[i] += speed[i] * delta
	queue_redraw()

func _draw() -> void:
	var shape := PackedVector2Array([SIZE, Vector2(0.0, SIZE.y)])
	for i in dip.size():
		shape.append(Vector2(i * GAP, dip[i]))
	draw_colored_polygon(shape, Color.STEEL_BLUE)
